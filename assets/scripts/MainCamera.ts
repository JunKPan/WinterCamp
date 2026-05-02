import { _decorator, Camera, Component, director, Node, Vec2, Vec3 } from 'cc';
import { PlayerController } from './PlayerController';
import { nullOrNotInScene } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('MainCamera')
export class MainCamera extends Component {
    private static _instance: MainCamera;
    public static get instance(): MainCamera{
        if(nullOrNotInScene(this._instance)){
            this._instance = director.getScene().getComponentInChildren(MainCamera);
        }
        if(nullOrNotInScene(this._instance)){
            console.warn("Can not find a `MainCamera` instance in the current scene.");
        }
        return this._instance;
    }

    private _camera: Camera;
    public get camera(): Camera{
        if(this._camera == null){
            this._camera = this.getComponent(Camera);
        }
        if(this._camera == null){
            console.warn("`MainCamera` needs a `Camera` component attached to the node.");
        }
        return this._camera;
    }

    update(deltaTime: number) {
        if(PlayerController.anyPlayer != null){
            this.node.setWorldPosition(PlayerController.anyPlayer.node.worldPosition);
        }
    }


    /**
     * Convert a screen space location to a world space location, whose z component is 0.  
     * If `MainCamera` instance cann't find its camera, this function simply returns 
     * `new Vec3(screenLocation.x, screenLocation.y, 0)`.
     */
    public screenToWorld(screenLocation: Vec2): Vec3{
        const touchScreenLocation: Vec3 = new Vec3(screenLocation.x, screenLocation.y, 0);
        let touchWorldLocation: Vec3 = touchScreenLocation;
        if(MainCamera.instance.camera != null){
            touchWorldLocation = MainCamera.instance.camera.screenToWorld(touchScreenLocation);
        }
        return touchWorldLocation;
    }
}


