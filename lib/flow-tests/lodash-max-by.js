// @flow

import maxBy from 'lodash/fp/maxBy.js';

type Row = { +time: number };
declare const rows: $ReadOnlyArray<Row>;
declare function expectRow(row: Row): void;

const latest = maxBy('time')(rows);
if (latest) {
  expectRow(latest);
}
// $FlowExpectedError[incompatible-call]
expectRow(latest);
// $FlowExpectedError[incompatible-call]
expectRow(maxBy((row: Row) => row.time, rows));
