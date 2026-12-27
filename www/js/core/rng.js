(function (AK) {
  'use strict';
  /* mulberry32: tiny, fast, serialisable (state = one int) so a run can resume with identical fate */
  function RNG(seed) { this.s = (seed >>> 0) || 1; }
  RNG.prototype.next = function () {
    this.s = (this.s + 0x6D2B79F5) | 0;
    var t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  RNG.prototype.int = function (a, b) { return a + Math.floor(this.next() * (b - a + 1)); };
  RNG.prototype.float = function (a, b) { return a + this.next() * (b - a); };
  RNG.prototype.chance = function (p) { return this.next() < p; };
  RNG.prototype.pick = function (arr) { return arr[Math.floor(this.next() * arr.length)]; };
  RNG.prototype.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(this.next() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  RNG.prototype.weighted = function (arr, wf) {
    var tot = 0, i; for (i = 0; i < arr.length; i++) tot += wf(arr[i]);
    var r = this.next() * tot;
    for (i = 0; i < arr.length; i++) { r -= wf(arr[i]); if (r <= 0) return arr[i]; }
    return arr[arr.length - 1];
  };
  RNG.prototype.gauss = function () { return (this.next() + this.next() + this.next() + this.next() - 2) / 0.5773; };
  RNG.prototype.getState = function () { return this.s; };
  RNG.prototype.setState = function (s) { this.s = s | 0; };
  /* xmur3-style string hash -> uint32 */
  function hash(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  AK.RNG = RNG; AK.hash = hash;
  AK.rngFor = function (s) { return new RNG(typeof s === 'string' ? hash(s) : s); };
})(window.AK = window.AK || {});
