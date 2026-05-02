import { _decorator, Canvas, CCFloat, Component, director, instantiate, math, Node, Prefab, resources, Vec2, view } from 'cc';
import { PlayerController } from './PlayerController';
import { nullOrNotInScene } from './Tools';
import { FlakeEntity } from './FlakeEntity';
const { ccclass, property } = _decorator;

@ccclass('FlakeGenerator')
export class FlakeGenerator extends Component {
    protected start(): void {
        this.loadFlakePrefab();
    }

    protected update(dt: number): void {
        this.generateFlakes(dt);
    }

    /**How many flakes it will generate per second, in the area. */
    @property({type: CCFloat})
    public flakeGenerationFrequency: number = 1;

    /**Flakes will only generate within a certain range within the center. */
    @property({type: CCFloat})
    public flakeGenerationRadius: number = 100;

    /**Flakes will only generate within a certain range within the center.*/
    @property({type: Node})
    public center: Node;

    private _flakePrefab: Prefab;

    private loadFlakePrefab(){
        resources.load("prefabs/FlakeEntity", Prefab, (err, prefab) => {
            if(err){
                console.warn(`Can not load flake's prefab. \n${err.message}`);
            }
            else{
                this._flakePrefab = prefab;
            }
        });
    }

    /**The instantiated flakes will set this as their parent node. */
    private get _flakeParent(): Node{
        if(nullOrNotInScene(this._tempFlakeParent)){
            this._tempFlakeParent = director.getScene().getComponentInChildren(Canvas)?.node;
        }
        return this._tempFlakeParent;
    }
    private _tempFlakeParent: Node;

    /**
     * How many flakes needs to be generated this frame.  
     * This is a decimal number, and the integer part of this number 
     * will be usde as the amount of the flakes that need to generate each frame, 
     * while the decimal part will remain.
     */
    private _flakesToGenerate: number = 0;

    /**
     * Try to generate flakes per frame.
     */
    private generateFlakes(deltaTime: number){
        if(this._flakePrefab == null) return;

        // Flakes will generate around this location.
        let centerLocation: Vec2 = 
        this.center == null ? 
        new Vec2(0, 0) : 
        new Vec2(this.center.worldPositionX, this.center.worldPositionY);

        // Calculate how many flakes will generate this frame.
        this._flakesToGenerate += this.flakeGenerationFrequency * deltaTime;
        const flakeAmount = Math.floor(this._flakesToGenerate);
        this._flakesToGenerate -= flakeAmount;
        for(let i = 0; i < flakeAmount; i++){
            const location: Vec2 = new Vec2(
            math.randomRange(centerLocation.x - this.flakeGenerationRadius, centerLocation.x + this.flakeGenerationRadius),
            math.randomRange(centerLocation.y - this.flakeGenerationRadius, centerLocation.y + this.flakeGenerationRadius));
            const flakeNode = instantiate(this._flakePrefab);
            flakeNode.setParent(this._flakeParent);
            flakeNode.setWorldPosition(location.x, location.y, 0);
            const flake = flakeNode.getComponent(FlakeEntity);
            if(flake){
                flake.containedFlakes = math.randomRangeInt(FlakeEntity.containedFlakesMin, FlakeEntity.containedFlakesMax);
                const scale = math.lerp(0.4, 1.0, 
                (flake.containedFlakes - FlakeEntity.containedFlakesMin) / 
                (FlakeEntity.containedFlakesMax - FlakeEntity.containedFlakesMin));
                flake.node.setScale(scale, scale, flake.node.scale.z);
            }
        }
    }
}


