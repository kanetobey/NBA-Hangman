// The live site at iPhone size in Safari's engine (WebKit) and in Chromium. It
// builds deploy/ the way Netlify does and serves it from this machine. Every
// outside request is answered here instead of going out, so no test reaches the
// live site, Google Fonts or the crash log.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webkit, chromium, devices } from 'playwright';

// SITE points the tests at another copy of the repo, to see them fail on an old one.
const REPO = resolve(process.env.SITE || fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const PHONE = { ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 };

let server, url;
before(async () => {
  execFileSync(join(REPO, 'build-deploy.sh'));
  server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, 'http://x').pathname);
    try {
      const body = await readFile(join(REPO, 'deploy', path === '/' ? 'index.html' : path));
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'text/html' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  url = `http://127.0.0.1:${server.address().port}/`;
});
after(() => server.close());

for (const [name, engine] of Object.entries({ webkit, chromium })) {
  test(name, async t => {
    const browser = await engine.launch();
    const open = async ({ setup = null, arg = null, ...options } = {}) => {
      const ctx = await browser.newContext({ ...PHONE, ...options });
      if (setup) await ctx.addInitScript(setup, arg);
      const page = await ctx.newPage();
      page.setDefaultTimeout(30_000);   // the first picture on a cold WebKit can take ten seconds
      page.problems = [];
      page.on('pageerror', e => page.problems.push(e.message));
      page.on('console', m => { if (m.type() === 'error') page.problems.push(m.text()); });
      await page.route(u => u.origin !== new URL(url).origin, r => {
        if (/murder-cycle/.test(r.request().url())) page.problems.push('asked for the crash log');
        return r.fulfill({ status: 200, contentType: 'text/css', body: '' });
      });
      await page.goto(url);
      return page;
    };
    const fits = async (page, where, width = 390) => {
      const wide = await page.evaluate(() => document.scrollingElement.scrollWidth);
      assert.ok(wide <= width, `${where} is ${wide}px wide on a ${width}px screen`);
    };
    // Letters that aren't in the answer, pressed on the game's own keys.
    const foul = async (page, times) => {
      const wrong = await page.evaluate(n => [...'qwertyuiopasdfghjklzxcvbnm'].filter(c => !answer.includes(c)).slice(0, n), times);
      for (const c of wrong) await page.click(`[data-key="${c}"]`);
      assert.equal(await page.locator('.foul-dot.filled').count(), times);
    };
    const stat = (page, id) => page.evaluate(id => document.getElementById(id).textContent.replace(/\D/g, ''), id);
    const withStreak = { setup: () => localStorage.setItem('nbaHangman2.stats', JSON.stringify({ wins: 7, losses: 2, streak: 3, best: 3, points: 900, noHintWins: 0 })) };

    await t.test('loads, takes a guess and fits the screen, long names too', async () => {
      const page = await open();
      await fits(page, 'the first screen');
      await page.click('#tab-teams');
      const letter = await page.evaluate(() => answer[0]);
      await page.click(`[data-key="${letter}"]`);
      assert.ok(await page.locator('.tile.revealed').count() > 0);
      for (const who of ['Shai Gilgeous-Alexander', 'Giannis Antetokounmpo', 'Kareem Abdul-Jabbar']) {
        await page.evaluate(who => { pools.players = [PLAYER_DATA.find(p => p.n === who)]; startRound('players'); }, who);
        await fits(page, who);
      }
      assert.deepEqual(page.problems, []);
    });

    await t.test('the longest name fits on a tablet and a laptop', async () => {
      const page = await open();
      for (const width of [768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.evaluate(() => { pools.players = [PLAYER_DATA.find(p => p.n.startsWith('Shai'))]; startRound('players'); });
        const over = await page.evaluate(() => {
          const card = document.getElementById('game-card').getBoundingClientRect();
          return Math.max(...[...document.querySelectorAll('.tile')].map(t => t.getBoundingClientRect().right)) - card.right;
        });
        assert.ok(over <= 0, `the name runs ${over}px past its card at ${width}px`);
      }
    });

    for (const way of ['#new-game-btn', '#tab-players']) {
      await t.test(`leaving at five fouls is a loss (${way})`, async () => {
        const page = await open(withStreak);
        await page.click('#tab-teams');
        const team = await page.evaluate(() => current.n);
        await foul(page, 5);
        await page.click(way);
        assert.equal(await stat(page, 'stat-streak'), '0');
        assert.equal(await stat(page, 'stat-losses'), '3');
        assert.match(await page.textContent('#history-list li.lost'), new RegExp(`Team.*${team}`));
        assert.equal(await page.locator('.foul-dot.filled').count(), 0);
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('nbaHangman2.stats')).streak), 0);
      });
    }

    await t.test('leaving before that is still free', async () => {
      const page = await open(withStreak);
      await page.click('#tab-teams');
      await foul(page, 4);
      await page.click('#new-game-btn');
      assert.equal(await stat(page, 'stat-streak'), '3');
      assert.equal(await stat(page, 'stat-losses'), '2');
    });

    await t.test('keys pressed in 1.0 do not guess in 2.0', async () => {
      const page = await open();
      await page.click('#tab-teams');
      await page.click('#vt-1');
      await page.frameLocator('#v1-frame').locator('.letter-row button').first().waitFor();
      for (const c of 'aeioxzq') await page.keyboard.press(c);
      assert.equal(await page.evaluate(() => revealed.size + wrongSet.size), 0);
      await page.click('#vt-2');
      await page.keyboard.press('a');
      assert.equal(await page.evaluate(() => revealed.size + wrongSet.size), 1);
      assert.deepEqual(page.problems, []);
    });

    await t.test('plays with storage blocked', async () => {
      const page = await open({ setup: () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }) });
      await page.click('#tab-teams');
      await page.click('#sound-btn');
      assert.equal(await page.textContent('#sound-btn'), '🔇');
      await foul(page, 6);
      await page.click('#modal-next-btn');
      assert.equal(await stat(page, 'stat-losses'), '1');
      assert.deepEqual(page.problems, []);
    });

    await t.test('every button takes a tap 44px across', async () => {
      const page = await open();
      await page.click('#tab-teams');
      const small = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent || b.matches('.vt-btn')).flatMap(b => {
        if (!b.matches('.vt-btn')) b.scrollIntoView({ block: 'center' });
        const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hits = (dx, dy) => b.contains(document.elementFromPoint(x + dx, y + dy));
        // ten letter keys in a row can't be 44px wide: they only have to leave no gap
        const wide = b.matches('.kb-key') ? [] : [[-21.5, 0], [21.5, 0]];
        return [[0, -21.5], [0, 21.5], ...wide].every(([dx, dy]) => hits(dx, dy)) ? [] : [`${b.id || b.textContent.trim()} ${Math.round(r.width)}x${Math.round(r.height)}`];
      }));
      assert.deepEqual(small, []);
      const gap = await page.evaluate(() => {
        document.querySelector('[data-key="q"]').scrollIntoView({ block: 'center' });
        const [q, w] = ['q', 'w'].map(k => document.querySelector(`[data-key="${k}"]`).getBoundingClientRect());
        return document.elementFromPoint((q.right + w.left) / 2, q.top + 20).matches('.kb-key');
      });
      assert.ok(gap, 'a tap between two keys is lost');
    });

    await t.test('iPhone page height, no zoom on typing, blur in older Safari', async () => {
      const page = await open();
      assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('type-input')).fontSize)) >= 16);
      const css = await (await page.request.get(url + 'v2.css')).text();
      assert.match(css, /min-height: 100vh;\s*min-height: 100dvh;/);
      const plain = css.match(/^\s*backdrop-filter:/gm).length;
      assert.equal(css.match(/^\s*-webkit-backdrop-filter:/gm)?.length, plain);
    });

    await t.test('less motion when the device asks for it', async () => {
      const page = await open({ reducedMotion: 'reduce' });
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.pregame-ball')).animationName), 'none');
      await page.click('#tab-teams');
      const before = await page.evaluate(() => document.getElementById('confetti-canvas').width);
      await page.evaluate(() => { for (const c of new Set(answer)) handleGuess(c); });
      await page.waitForSelector('#modal-next-btn');
      assert.equal(await page.evaluate(() => document.getElementById('confetti-canvas').width), before);
    });

    await browser.close();
  });
}
