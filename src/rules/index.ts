import type { Rule } from './rule.js';
import { rootFile } from './root-file.js';
import { fileName } from './file-name.js';
import { translation } from './translation.js';
import { encoding } from './encoding.js';
import { fileSize } from './file-size.js';
import { headerBlock } from './header-block.js';
import { specUri } from './spec-uri.js';
import { headerRecommended } from './header-recommended.js';
import { expired } from './expired.js';
import { singleH1 } from './single-h1.js';
import { h1Form } from './h1-form.js';
import { headingLevels } from './heading-levels.js';
import { rootSections } from './root-sections.js';
import { context } from './context.js';
import { contextConventions } from './context-conventions.js';
import { nestedContext } from './nested-context.js';
import { nestedListed } from './nested-listed.js';
import { relativeDates } from './relative-dates.js';
import { refsResolve } from './refs-resolve.js';
import { indexAmbiguous } from './index-ambiguous.js';
import { externalUrls } from './external-urls.js';
import { sourceLines } from './source-lines.js';
import { sourcesPresent } from './sources-present.js';
import { figureFormat } from './figure-format.js';
import { figureIds } from './figure-ids.js';
import { figureUnits } from './figure-units.js';
import { termFormat } from './term-format.js';
import { termResolve } from './term-resolve.js';
import { termDefined } from './term-defined.js';
import { termExpected } from './term-expected.js';
import { termConflict } from './term-conflict.js';
import { tierRefs } from './tier-refs.js';
import { instructionsPlacement } from './instructions-placement.js';
import { instructionsScope } from './instructions-scope.js';
import { hiddenContent } from './hidden-content.js';

export type { Rule } from './rule.js';

/** Appendix C, in its order. */
export const rules: Rule[] = [
  rootFile,
  fileName,
  translation,
  encoding,
  fileSize,
  headerBlock,
  specUri,
  headerRecommended,
  expired,
  singleH1,
  h1Form,
  headingLevels,
  rootSections,
  context,
  contextConventions,
  nestedContext,
  nestedListed,
  relativeDates,
  refsResolve,
  indexAmbiguous,
  externalUrls,
  sourceLines,
  sourcesPresent,
  figureFormat,
  figureIds,
  figureUnits,
  termFormat,
  termResolve,
  termDefined,
  termExpected,
  termConflict,
  tierRefs,
  instructionsPlacement,
  instructionsScope,
  hiddenContent,
];
