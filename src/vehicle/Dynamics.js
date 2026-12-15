// Uproszczony model jednośladowy z siłą docisku i spadkiem przyczepności na mokrym asfalcie.
// Docelowo zastąpić modelem z zawieszeniem i osobnymi oponami (rozszerzalne: pole `grip`).
export class Dynamics {
  constructor(start) {
    Object.assign(this, { x: start.x, y: start.y, z: start.z, heading: start.heading, vx: 0, vz: 0, yawRate: 0, steer: 0, rpm: 4000, gear: 1, wet: 0.85 });
    this.mass = 800; this.wheelbase = 3.6; this.maxSteer = 0.35;
    this.ratios = [0, 3.2, 2.4, 1.9, 1.55, 1.3, 1.1, 0.95, 0.85]; this.gearsTopKmh = [0, 90, 130, 170, 210, 250, 290, 320, 350];
  }
  get speed() { return Math.hypot(this.vx, this.vz); }
  step(dt, input, offTrack) {
    const sp = this.speed, kmh = sp * 3.6;
    // docisk rośnie z v², mokro obniża mu: aquaplaning powyżej ~270 km/h w kałuży (kałuże: TODO z shadera)
    const down = 1 + 0.0009 * sp * sp;
    const mu = 1.9 * (1 - 0.42 * this.wet) * (offTrack ? 0.45 : 1) * down;
    const maxSteer = this.maxSteer / (1 + sp / 22);
    this.steer += (input.steer * maxSteer - this.steer) * Math.min(1, dt * 7);

    // bieg i obroty
    while (this.gear < 8 && kmh > this.gearsTopKmh[this.gear] * 0.95) this.gear++;
    while (this.gear > 1 && kmh < this.gearsTopKmh[this.gear - 1] * 0.7) this.gear--;
    this.rpm = 4500 + 9000 * Math.min(1, kmh / this.gearsTopKmh[this.gear]);

    // siły wzdłużne (ciąg ograniczony przyczepnością napędu)
    const drive = input.throttle * Math.min(28000 * (90 / Math.max(90, kmh)), mu * this.mass * 9.81 * 1.1);
    const brake = input.brake * Math.min(mu * this.mass * 9.81 * 1.3, 40000) * Math.sign(this.vz || 1);
    const drag = 0.9 * sp * this.vz + 150 * this.vz * 0.01;
    this.vz += ((drive - brake - drag) / this.mass) * dt;
    if (this.vz < 0) this.vz = Math.max(this.vz, -8);

    // boczna: kąt znoszenia → siła z nasyceniem (poślizg po przekroczeniu mu)
    const slip = Math.atan2(this.vx, Math.max(Math.abs(this.vz), 2)) - this.steer * Math.sign(this.vz || 1) * 0.0;
    const desiredYaw = (this.vz / this.wheelbase) * Math.tan(this.steer);
    this.yawRate += (desiredYaw - this.yawRate) * Math.min(1, dt * 6 * mu / 1.5);
    let fLat = -this.vx * 5000 * Math.min(1, mu / 1.2);
    const maxLat = mu * this.mass * 9.81;
    fLat = Math.max(-maxLat, Math.min(maxLat, fLat));
    this.vx += (fLat / this.mass) * dt;
    // przeciążenie > przyczepność → podsterowność/poślizg
    const latDemand = Math.abs(this.vz * this.yawRate) * this.mass;
    if (latDemand > maxLat) { const k = maxLat / latDemand; this.yawRate *= 0.5 + 0.5 * k; this.vx += Math.sign(-this.yawRate || 1) * -0.4 * (1 - k) * dt * sp; }

    this.heading += this.yawRate * dt;
    const s = Math.sin(this.heading), c = Math.cos(this.heading);
    this.x += (s * this.vz + c * this.vx) * dt;
    this.z += (c * this.vz - s * this.vx) * dt;
    return { kmh, gear: this.gear, rpm: this.rpm };
  }
}
