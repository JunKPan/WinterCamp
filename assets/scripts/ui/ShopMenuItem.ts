import { _decorator, Canvas, Component, director, EventTouch, Input, input, Label, Node, Rect, Sprite, SpriteFrame, UITransform, Vec2 } from 'cc';
import { Decoration, DecorationFactory } from '../decoration/Decoration';
import { MainCamera } from '../MainCamera';
import { PlayerController } from '../PlayerController';
const { ccclass, property } = _decorator;

@ccclass('ShopMenuItem')
export class ShopMenuItem extends Component {
    protected start(): void {
        this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    @property({type: Sprite})
    public sprite: Sprite;

    @property({type: Label})
    public label: Label;

    private _decorationFactory: DecorationFactory;
    /**
     * Indicates the decoration this item corresponds to.
     */
    public get decorationFactory(): DecorationFactory{
        return this._decorationFactory;
    }

    /**
     * @param factory Sets the decoration this item corresponds to.
     */
    public set(factory: DecorationFactory){
        this._decorationFactory = factory;
        if(factory != null){
            if(this.sprite != null){
                factory.loadIconAndDo((icon) => {this.sprite.spriteFrame = icon;})
            }
            if(this.label != null){
                this.label.string = factory.price.toFixed(0);
            }
        }
    }
    
    private _tempDecorationNode: Node;

    /**
     * When player tries to drag this item, it will instantiate a decoration.
     */
    private onTouchStart(event: EventTouch){
        if(this.decorationFactory == null || PlayerController.anyPlayer == null) return;

        if(PlayerController.anyPlayer.balance >= this.decorationFactory.price){
            PlayerController.anyPlayer.balance -= this.decorationFactory.price;
            this.decorationFactory.instantiateAndDo((node) => {
                this._tempDecorationNode = node;
            });
        }
    }

    private onTouchMove(event: EventTouch){
        // Note that _tempDecorationNode won't be immediately assigned after onTouchStart() is called.
        if(this._tempDecorationNode != null){
            this._tempDecorationNode.setWorldPosition(MainCamera.instance.screenToWorld(event.getLocation()));
        }
    }

    private onTouchEnd(event: EventTouch){
        this._tempDecorationNode = null;
    }
}


