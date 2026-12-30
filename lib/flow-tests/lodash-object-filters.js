// @flow

import mapValues from 'lodash/fp/mapValues.js';
import omitBy from 'lodash/fp/omitBy.js';
import pickBy from 'lodash/fp/pickBy.js';

type Row = { +id: string };
declare const rows: { +[string]: Row };
declare const optionalRows: { +[string]: ?Row };
declare function expectRow(row: Row): void;
declare function expectString(value: string): void;

const present = pickBy(Boolean)(optionalRows);
const kept = omitBy((row: Row, key: string) => row.id === key)(rows);
const labels = mapValues.convert({ cap: false })(
  (row: Row, key: string) => key + row.id,
)(rows);
expectRow(present.first);
expectRow(kept.first);
expectString(labels.first);
// $FlowExpectedError[prop-missing]
void present.first.missing;
// $FlowExpectedError[prop-missing]
void kept.first.missing;
// $FlowExpectedError[incompatible-call]
expectRow(labels.first);
