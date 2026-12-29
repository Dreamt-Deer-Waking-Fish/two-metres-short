import {buildPlot} from './rect-builder.js';

export function demo() {
  return { dims: [7,2], example: [2,7], attempts: 1, solved:true, done:true };
}
export function preview() {
  return { dims:[7,2] };
}
export function mount(root,c) {
  const sheet = c.state.rect;
  return buildPlot(root,c,{
    sheet, side:4, lo:1,
    onSolve(example) {
      sheet.example=example;
      sheet.done=true;
    },
    onNext() { c.go('wall'); }
  });
}
