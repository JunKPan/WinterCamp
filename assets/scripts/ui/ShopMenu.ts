import { _decorator, Component, instantiate, Layout, Node, Prefab, resources } from 'cc';
import { DecorationFactory } from '../decoration/Decoration';
import { ShopMenuItem } from './ShopMenuItem';
const { ccclass, property } = _decorator;

@ccclass('ShopMenu')
export class ShopMenu extends Component {
    /**
     * There may be multiple layouts to sort the decorations by their genre.
     */
    @property([Layout])
    public layouts: Layout[] = [];

    /**
     * Currently displayed layout.
     */
    private curLayout: Layout;

    start() {
        this.curLayout = this.layouts[0];
        this.init();
    }

    update(deltaTime: number) {
        
    }

    private _itemPrefab: Prefab;

    /**
     * Initiation of the ShopMenu UI.  
     * It pushes all kinds of decorations as items to the UI's layouts.
     */
    private init(){
        if(this._itemPrefab == null){
            resources.load("ui/ShopMenuItem", Prefab, (err, prefab) =>{
                if(err){
                    console.error("Failed to load ShopMenuItem prefab.");
                }
                this._itemPrefab = prefab;
                this.pushAllItems();
            });
        }
        else{
            this.pushAllItems();
        }
    }

    /**
     * Instantiate one item and add it to its corresponding layout.  
     * > Note that `_itemPrefab` must be loaded before this function is called.
     * @param factory Use this parameter to indicate which kind of decoration the added item corresponds to.
     */
    private pushOneItem(factory: DecorationFactory){
        if(this._itemPrefab == null) return;

        // TODO: Set the items as children of different layouts by their genres.
        const item: Node = instantiate(this._itemPrefab);
        item.setParent(this.layouts[0].node);
        const shopMenuItem: ShopMenuItem = item.getComponent(ShopMenuItem);
        if(shopMenuItem == null){
            console.error("Failed to get ShopMenuItem component in loaded prefab.");
            return;
        }
        shopMenuItem.set(factory);
    }

    /**
     * Call `pushOneItem()` multiple times for every factory in `DecorationFactory.factories`.
     */
    private pushAllItems(){
        for(const [DecorationType, factory] of DecorationFactory.factories){
            this.pushOneItem(factory);
        }
    }
}


