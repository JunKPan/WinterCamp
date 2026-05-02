import { _decorator, clamp, clamp01, Collider2D, Component, Contact2DType, game, IPhysics2DContact, ITriggerEvent, Node, RigidBody2D, Sprite, UIOpacity, Vec3 } from 'cc';
import { PlayerController } from './PlayerController';
const { ccclass, property } = _decorator;

/**
 * Let it go~ let it go~
 */
@ccclass('FlakeEntity')
export class FlakeEntity extends Component {
    protected start() {
        // Start life count down.
        this.startLifeCountdown();

        // Start fade in transition.
        if(this._uiOpacity){
            this._uiOpacity.opacity = 0;
            this.fadeSchedule(true);
        }
        
        // Assign physic components.
        this._collider = this.getComponent(Collider2D);
        this._rigidbody = this.getComponent(RigidBody2D);

        if(this._rigidbody == null){
            console.warn("FlakeEntity needs RigidBody2D.");
        }
        else{
            // BOX2D needs this to be set as true, so that collision callbacks can work.
            this._rigidbody.enabledContactListener = true;
        }

        if(this._collider == null){
            console.warn("FlakeEntity needs Collider2D.");
        }
        else{
            this._collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }


    // ----------------
    // Contained Flakes
    // ----------------
    public static containedFlakesMax: number = 20;
    public static containedFlakesMin: number = 5;

    public get containedFlakes(): number{
        return this._containedFlakes;
    }
    public set containedFlakes(value: number){
        value = clamp(value, FlakeEntity.containedFlakesMin, FlakeEntity.containedFlakesMax);
        this._containedFlakes = value;
    }
    private _containedFlakes: number = 2;


    // ----------------
    // Collision
    // ----------------
    private _collider: Collider2D;
    private _rigidbody: RigidBody2D;

    onBeginContact (selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const player: PlayerController = otherCollider.getComponent(PlayerController);
        if(player != null){
            this.scheduleOnce(() => {
                player.balance += this.containedFlakes;
                this.node.destroy();
            }, 0);
        }
    }


    // ----------------
    // Life Time
    // ----------------
    /**
     * A flake entity will destory itself after its lifetime(in seconds).
     */
    public lifeTime: number = 180;

    private startLifeCountdown(){
        this.scheduleOnce(() => {
            console.log("A flake's life has come to an end.");
            this.fadeSchedule(false, () => { this.node.destroy(); });
        }, this.lifeTime);
    }


    // ----------------
    // Fade Transition
    // ----------------   
    /**
     * The time the fade transition lasts for.
     */
    public fadeTime: number = 255;

    private _tempUIOpacity: UIOpacity;
    private get _uiOpacity(): UIOpacity{
        if(this._tempUIOpacity == null){
            this._tempUIOpacity = this.getComponent(UIOpacity);
        }
        return this._tempUIOpacity;
    }

    /**
     * Implement fade transition by a recursive approach. 
     * Note that you may need to set the alpha of `_sprite.color` before calling this function. 
     * Since, for example, this function will not set the alpha to 0 at first in "fade in" mode.
     * @param isFadeIn Is this transition a fade in transition, or a fade out transition.
     * @param callback This will be called after the transition is done.
     */
    private fadeSchedule(isFadeIn: boolean, callback?: () => void){
        if(this._uiOpacity == null) return;

        let tempAlpha = this._uiOpacity.opacity;
        const func = () => {
            // Set the alpha.            
            const deltaAlpha = (isFadeIn ? 1 : -1) * this.fadeTime * game.deltaTime;
            tempAlpha = clamp(tempAlpha + deltaAlpha, 0, 255);
            this._uiOpacity.opacity = tempAlpha;

            // Recurse.
            const endCondition: boolean = isFadeIn ? tempAlpha >= 255 : tempAlpha <= 0;
            if(endCondition){
                if(callback)
                    callback();
                this.unschedule(func);
            }
        };
        this.schedule(func, 0);
    }
}


