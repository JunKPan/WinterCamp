import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

/**
 * A map container whose key is number, and is sorted in ascendence by key.
 */
@ccclass('SortedMap')
export class SortedMap<T> {
    private _map: Map<number, T> = new Map();

    /**
     * Set the value of a key. New key will be added if the given key doesn't exist in the map.
     */
    public set(key: number, value: T){
        this.checkAndAddKey(key);
        this._map.set(key, value);
    }

    /**
     * Get the value corresponds to the given key.  
     * Return `undefined` if the given key does not exist.
     */
    public get(key: number): T | undefined{
        return this._map.get(key);
    }

    /**
     * return this._map.has(key);
     */
    public has(key: number): boolean{
        return this._map.has(key);
    }

    public forEach(func: (value: T, key: number) => void){
        this._map.forEach(func);
    }

    /**
     * Checks if the given key exists. If not, add the key to the map.  
     * Map will be sorted if a new key is added.
     * @returns Whether the key exists or not.
     */
    private checkAndAddKey(key: number): boolean{
        const has = this._map.has(key);
        if(!has){
            // add the key as an entry (value initialized to null)
            this._map.set(key, null as unknown as T);
            const sortedArray = Array.from(this._map.entries()).sort((a, b) => {
                return a[0] - b[0];
            });
            this._map = new Map<number, T>(sortedArray);
        }
        return has;
    }
}


