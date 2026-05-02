import { _decorator, Component, Node } from 'cc';
import { ShopMenu } from './ShopMenu';
import { Decoration } from '../decoration/Decoration';
const { ccclass, property } = _decorator;

@ccclass('UIManager')
export class UIManager extends Component {
    @property({type: Node})
    public shopMenuNode: Node;

    private _shopMenu: ShopMenu = null;
    private get shopMenu(): ShopMenu{
        if(this._shopMenu == null && this.shopMenuNode != null)
            this._shopMenu = this.shopMenuNode.getComponent(ShopMenu);
        return this._shopMenu;
    }

    public toggleShopMenu(){
        if(this.shopMenuNode == null) return;
        this.shopMenuNode.active = !this.shopMenuNode.active;
        Decoration.isInEditMode = this.shopMenuNode.active;
    }

    @property({type: Node})
    public settingMenuNode: Node;

    public toggleSettingMenu(){
        if(this.settingMenuNode == null) return;
        this.settingMenuNode.active = !this.settingMenuNode.active;
    }
}


