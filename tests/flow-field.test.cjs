const test = require('node:test');
const assert = require('node:assert/strict');
const { velocity } = require('../scripts/flow-field.js');

test('uniform inflow is recovered far from the pointer', () => {
  const [u,v] = velocity(-100000,200,0,0,50,100);
  assert(Math.abs(u-100)<.0001);
  assert(Math.abs(v)<.0001);
});
test('flow passes through the center and slows smoothly toward it', () => {
  const center = velocity(0,0,0,0,50,100);
  assert(Math.abs(center[0]-12)<1e-8);
  assert(Math.abs(center[1])<1e-10);
  let previous=center[0];
  for (let x=1;x<=300;x++) {
    const [u,v]=velocity(x,0,0,0,50,100);
    assert(u>previous);
    assert(Math.abs(v)<1e-10);
    previous=u;
  }
});
test('flow is symmetric about the inflow axis and independent of pointer speed', () => {
  const a=velocity(-70,25,0,0,50,100),b=velocity(-70,-25,0,0,50,100);
  assert(Math.abs(a[0]-b[0])<1e-10);
  assert(Math.abs(a[1]+b[1])<1e-10);
  assert(Math.hypot(...a)>0);
  assert.deepEqual(a,velocity(-70,25,0,0,50,100));
});
