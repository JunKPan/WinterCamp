import { _decorator, CCBoolean, CCFloat, Component, director, EventTouch, input, Input, Node, RigidBody2D, Vec2 } from 'cc';
import { MyEvent } from './MyEvent';
import { nullOrNotInScene } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('PlayerController')
export class PlayerController extends Component {
    start() {
        input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        input.on(Input.EventType.TOUCH_CANCEL, this.onTouchCanel, this);
        this._rigidBody = this.getComponent(RigidBody2D);
    }

    @property({})
    public isControllable: boolean = true;

    @property({type: CCFloat})
    public moveSpeed: number = 1;

    @property({type: CCFloat})
    public moveSensitivity: number = 1;



    /**
     * Find the first `PlayerController` instance in the scene. 
     * Usually used when there's only one player in the scene.
     */
    public static get anyPlayer(): PlayerController{
        if(nullOrNotInScene(this._anyPlayer)){
            this._anyPlayer = director.getScene().getComponentInChildren(PlayerController);
        }
        return this._anyPlayer
    }
    private static _anyPlayer: PlayerController;



    /**
     * Called when balance of flakes is changed.
     */
    public get onBalanceChanged(){
        return this._onBalanceChanged;
    }
    private _onBalanceChanged: MyEvent<(old: number, current: number) => void> = new MyEvent();

    /**Balance of flakes. */
    public get balance(): number{
        return this._balance;
    }
    public set balance(value: number){
        if(this._balance != value){
            const old = this._balance;
            this._balance = value;
            this.onBalanceChanged.emit(old, value);
        }
    }
    private _balance: number = 0;


    
    private _rigidBody: RigidBody2D = null;

    public onTouchMove(event: EventTouch) {
        if(!this.isControllable || this._rigidBody == null) return;

        // Calculate how player swipe the screen.
        const startLocation: Vec2 = event.getStartLocation();
        const curLocation: Vec2 = event.getLocation();
        const moveVector: Vec2 = new Vec2();
        Vec2.subtract(moveVector, curLocation, startLocation);

        // Calculate the velocity that should be applied to the player.
        const velocity: Vec2 = new Vec2();
        Vec2.multiplyScalar(velocity, moveVector, this.moveSensitivity);
        const velocityLength: number = Vec2.len(velocity);
        if(velocityLength > this.moveSpeed){
            Vec2.multiplyScalar(velocity, velocity, this.moveSpeed / velocityLength);
        }

        this._rigidBody.linearVelocity = velocity;
    }

    public onTouchEnd(event: EventTouch) {
        if(!this.isControllable || this._rigidBody == null) return;

        // Make the player stop moving.
        this._rigidBody.linearVelocity = Vec2.ZERO;
    }

    public onTouchCanel(event: EventTouch){
        this.onTouchEnd(event);
    }
}


