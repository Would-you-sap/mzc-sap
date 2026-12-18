/**
 * AdtViewLegacy - View handler for legacy SAP systems (BASIS < 7.50)
 *
 * Overrides delete() to use direct DELETE instead of /sap/bc/adt/deletion/ API.
 */
import { AdtView } from './AdtView';
import type { IViewConfig, IViewState } from './types';
export declare class AdtViewLegacy extends AdtView {
    delete(config: Partial<IViewConfig>): Promise<IViewState>;
}
//# sourceMappingURL=AdtViewLegacy.d.ts.map