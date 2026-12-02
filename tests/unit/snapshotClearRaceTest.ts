import type {OnyxKey, OnyxUpdate} from '../../lib/types';
import Onyx from '../../lib';
import waitForPromisesToResolve from '../utils/waitForPromisesToResolve';

const ONYX_KEYS = {COLLECTION: {ANIMALS: 'animals_', SNAPSHOT: 'snapshot_'}};
const cat = `${ONYX_KEYS.COLLECTION.ANIMALS}cat`;
const snapshot1 = `${ONYX_KEYS.COLLECTION.SNAPSHOT}1`;
const clearEntry = {onyxMethod: Onyx.METHOD.CLEAR, key: undefined, value: undefined} as unknown as OnyxUpdate<OnyxKey>;
const setCat = {onyxMethod: Onyx.METHOD.SET, key: cat, value: {name: 'Kitty'}} as OnyxUpdate<OnyxKey>;

describe('snapshots and clear', () => {
    beforeAll(() => Onyx.init({keys: ONYX_KEYS}));
    beforeEach(async () => {
        await Onyx.clear();
        await Onyx.set(cat, {name: 'Fluffy'});
        await Onyx.set(snapshot1, {search: {count: 1}, data: {[cat]: {name: 'Fluffy'}}});
    });

    it('clear after the set in the same update', async () => {
        await Onyx.update([setCat, clearEntry]);
        await waitForPromisesToResolve();
        expect(await Onyx.get(snapshot1)).toBeUndefined();
    });

    it('clear before the set in the same update', async () => {
        await Onyx.update([clearEntry, setCat]);
        await waitForPromisesToResolve();
        expect(await Onyx.get(snapshot1)).toBeUndefined();
    });

    it('separate Onyx.clear, then an update in the same tick (sign-out while a response lands)', async () => {
        await Promise.all([Onyx.clear(), Onyx.update([setCat])]);
        await waitForPromisesToResolve();
        expect(await Onyx.get(snapshot1)).toBeUndefined();
    });

    it('an update, then a separate Onyx.clear in the same tick', async () => {
        await Promise.all([Onyx.update([setCat]), Onyx.clear()]);
        await waitForPromisesToResolve();
        expect(await Onyx.get(snapshot1)).toBeUndefined();
    });
});
