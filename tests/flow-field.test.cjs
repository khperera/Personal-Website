const test = require('node:test');
const assert = require('node:assert/strict');
const { velocity } = require('../scripts/flow-field.js');

test('uniform inflow is recovered far from the cylinder', () => {
  const [u,v] = velocity(-100000,200,0,0,50,100);
  assert(Math.abs(u-100)<.0001);
  assert(Math.abs(v)<.0001);
});
test('the cylinder is impermeable and flow accelerates around its sides', () => {
  for (let angle=0;angle<Math.PI*2;angle+=.2) {
    const x=50*Math.cos(angle),y=50*Math.sin(angle);
    const [u,v]=velocity(x,y,0,0,50,100);
    assert(Math.abs(u*x+v*y)<1e-8);
  }
  assert.deepEqual(velocity(0,0,0,0,50,100),[0,0]);
  assert(Math.abs(velocity(0,50,0,0,50,100)[0]-200)<1e-8);
});
test('flow is symmetric about the inflow axis and independent of pointer speed', () => {
  const a=velocity(-70,25,0,0,50,100),b=velocity(-70,-25,0,0,50,100);
  assert(Math.abs(a[0]-b[0])<1e-10);
  assert(Math.abs(a[1]+b[1])<1e-10);
  assert(Math.hypot(...a)>0);
  assert.deepEqual(a,velocity(-70,25,0,0,50,100));
});
