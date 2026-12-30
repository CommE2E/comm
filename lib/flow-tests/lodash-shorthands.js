// @flow

import keyBy from 'lodash/fp/keyBy.js';
import orderBy from 'lodash/fp/orderBy.js';
import sortBy from 'lodash/fp/sortBy.js';

type Row = { +id: string, +time: number };
declare const rows: $ReadOnlyArray<Row>;
declare function expectRow(row: Row): void;

const indexed = keyBy('id')(rows);
const ordered = orderBy('time')('desc')(rows);
const sorted = sortBy(['time', 'id'])(rows);
expectRow(indexed.first);
expectRow(ordered[0]);
expectRow(sorted[0]);
// $FlowExpectedError[prop-missing]
void indexed.first.missing;
// $FlowExpectedError[prop-missing]
void ordered[0].missing;
// $FlowExpectedError[prop-missing]
void sorted[0].missing;
