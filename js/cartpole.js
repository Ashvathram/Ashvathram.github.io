// A cart-pole simulation and a small Q-learning agent. No page code here, so Node can test it.
function createCartPole(random = Math.random) {
  const BINS = [3, 3, 10, 9]; // cart position, cart speed, pole angle, pole speed
  const LIMIT = [2.4, 1.5, 0.21, 2];
  const CAP = 500;
  const states = BINS.reduce((a, b) => a * b, 1);
  let q = new Float64Array(states * 2);
  const agent = { episodes: 0, history: [], trained: false, CAP };

  const fresh = () => [0, 0, 0, 0].map(() => (random() - .5) * .1);
  const fallen = (s) => Math.abs(s[0]) > 2.4 || Math.abs(s[2]) > .21;
  function step(s, push) {
    const f = push ? 10 : -10, cos = Math.cos(s[2]), sin = Math.sin(s[2]);
    const t = (f + .05 * s[3] * s[3] * sin) / 1.1;
    const aa = (9.8 * sin - cos * t) / (.5 * (4 / 3 - .1 * cos * cos / 1.1));
    const a = t - .05 * aa * cos / 1.1;
    return [s[0] + .02 * s[1], s[1] + .02 * a, s[2] + .02 * s[3], s[3] + .02 * aa];
  }
  function index(s) {
    let k = 0;
    for (let i = 0; i < 4; i++) {
      const v = Math.floor((s[i] + LIMIT[i]) / (2 * LIMIT[i]) * BINS[i]);
      k = k * BINS[i] + Math.max(0, Math.min(BINS[i] - 1, v));
    }
    return k * 2;
  }
  const best = (k) => (q[k + 1] > q[k] ? 1 : 0);

  agent.fresh = fresh; agent.step = step; agent.fallen = fallen;
  // Before any training the agent has learned nothing, so it acts at random.
  agent.act = (s) => (agent.episodes ? best(index(s)) : random() < .5 ? 1 : 0);

  agent.episode = () => {
    const n = agent.episodes++;
    const explore = Math.max(.005, .4 * Math.exp(-n / 120)), rate = Math.max(.05, .5 * Math.exp(-n / 900));
    let s = fresh(), k = index(s), t = 0;
    while (t < CAP) {
      const a = random() < explore ? (random() < .5 ? 1 : 0) : best(k);
      s = step(s, a); t++;
      const end = fallen(s), m = index(s);
      const target = end ? -1 : .02 + .995 * q[m + best(m)];
      q[k + a] += rate * (target - q[k + a]);
      k = m;
      if (end) break;
    }
    agent.history.push(t);
    const last = agent.history.slice(-40);
    if (last.length === 40 && last.reduce((x, y) => x + y) / 40 > CAP * .8) agent.trained = true;
    return t;
  };
  agent.reset = () => { q = new Float64Array(states * 2); agent.episodes = 0; agent.history = []; agent.trained = false; };
  // Average steps balanced without exploring.
  agent.evaluate = (runs = 20, cap = CAP) => {
    let total = 0;
    for (let r = 0; r < runs; r++) { let s = fresh(), t = 0; while (t < cap && !fallen(s)) { s = step(s, agent.act(s)); t++; } total += t; }
    return total / runs;
  };
  // Practises a little longer and keeps the policy that balances longest.
  agent.polish = (rounds = 30) => {
    let top = -1, keep = q;
    for (let r = 0; r < rounds; r++) {
      const score = agent.evaluate(6, 3000);
      if (score > top) { top = score; keep = q.slice(); }
      if (score === 3000) break;
      for (let i = 0; i < 25; i++) agent.episode();
    }
    q = keep;
  };
  return agent;
}
if (typeof module !== "undefined") module.exports = createCartPole;
