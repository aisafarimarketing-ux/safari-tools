import { describe, expect, it } from 'vitest';
import { UNITS, changeRates, wifiCode } from './extras';

describe('desk extras', () => {
  it('Wi-Fi code escapes awkward passwords', () => {
    expect(wifiCode('Twiga Camp', 'simba;2027', false)).toBe('WIFI:T:WPA;S:Twiga Camp;P:simba\\;2027;;');
    expect(wifiCode('Guests', '', true)).toBe('WIFI:T:nopass;S:Guests;;');
    expect(wifiCode('Guests', '', false)).toBe('');
    expect(wifiCode(' ', 'x', false)).toBe('');
  });
  it('units', () => {
    const go = (from: string, v: number) => UNITS.find((u) => u.from === from)!.go(v);
    expect(go('km', 100)).toBeCloseTo(62.14, 2);
    expect(go('kg', 15)).toBeCloseTo(33.07, 2);
    expect(go('°C', 30)).toBe(86);
    expect(go('°F', 86)).toBeCloseTo(30);
  });
  it('rates move by a percent, rounded, and words stay', () => {
    const r = changeRates('Season\tAdult\tChild\nHigh\t1,250\t625\nLow\t$760\t2 - 11 yrs', 8, 5);
    expect(r[0].map((c) => c.out)).toEqual(['Season', 'Adult', 'Child']);
    expect(r[1].map((c) => c.out)).toEqual(['High', '1,350', '675']);
    expect(r[2].map((c) => c.out)).toEqual(['Low', '$820', '2 - 11 yrs']);
    expect(r[2][2].changed).toBe(false);
    expect(changeRates('980', 8, 0)[0][0].out).toBe('1058.40');
    expect(changeRates('1000', -5, 0)[0][0].out).toBe('950');
    expect(changeRates('High 1250', 10, 10)[0].map((c) => c.out)).toEqual(['High', '1380']);
    expect(changeRates('1000', 0, 5)[0][0].changed).toBe(false);
  });
});
