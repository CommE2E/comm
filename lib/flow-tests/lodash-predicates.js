// @flow

import find from 'lodash/fp/find.js';
import findIndex from 'lodash/fp/findIndex.js';
import findKey from 'lodash/fp/findKey.js';
import partition from 'lodash/fp/partition.js';
import some from 'lodash/fp/some.js';
import unionBy from 'lodash/fp/unionBy.js';

type Row = { +id: string, +active: boolean };
declare const rows: $ReadOnlyArray<Row>;
declare function expectRow(row: Row): void;
declare function expectKey(key: string): void;

const match = find({ id: 'first' })(rows);
const index = findIndex(['id', 'first'])(rows);
const all = unionBy('id')(rows)(rows);
const [active] = partition('active')(rows);
if (match && some(['active', true])(rows)) {
  expectRow(match);
  expectRow(all[index]);
  expectRow(active[0]);
}
// $FlowExpectedError[incompatible-call]
expectRow(match);
// $FlowExpectedError[prop-missing]
void active[0].missing;
// $FlowExpectedError[prop-missing]
void all[0].missing;

const findActiveKey = findKey((row: Row) => row.active);
const key = findActiveKey({ first: rows[0] });
if (key !== undefined) {
  expectKey(key);
}
// $FlowExpectedError[incompatible-call]
expectKey(key);
// $FlowExpectedError[incompatible-call]
findActiveKey({ first: 42 });
