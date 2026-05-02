import { _decorator, CCInteger, Component, Node, Vec2 } from 'cc';
import { NodesSorter } from './NodesSorter';
const { ccclass, property } = _decorator;

/**
 * Nodes with this component will adjust its sibling index, 
 * to make sure they are rendered in a right order.
 */
@ccclass('SortedNode')
export class SortedNode extends Component {
    protected start(): void {
        this.updatePositionRecord();

        // Add this node to its group.
        if(this.group == null){
            NodesSorter.instance.groups.set(this.groupId, new Array<SortedNode>());
        }
        this.group.push(this);
    }

    protected update(dt: number): void {
        // If the position is changed, tell NodesSorter to resort the group.
        if(!Vec2.equals(this._position, this._positionLastFrame)){
            NodesSorter.instance.needToSortGroup(this.groupId);
        }
        
        this.updatePositionRecord();
    }


    protected onDestroy(): void {
        // Remove this SortedNode instance from groups when destoried.
        const index = this.group.indexOf(this);
        if(index > -1){
            this.group.splice(index, 1);
            console.log(`SortedNode component of ${this.node.name} is destoried.`);
        }
    }


    // ----------------
    // World Position Of The Node.
    // ----------------
    private _positionLastFrame: Vec2;

    private get _position(): Vec2{
        return new Vec2(this.node.worldPositionX, this.node.worldPositionY);
    }

    private updatePositionRecord(){
        this._positionLastFrame = this._position;
    }


    // ----------------
    // The Group Of The Node.
    // ----------------
    @property({type: CCInteger})
    public readonly initialGroupId: number = 0;

    private _groupId: number;
    public set groupId(value: number){
        this._groupId = value;
        NodesSorter.instance.needToSortGroup(this._groupId);
    }
    public get groupId(): number{
        if(this._groupId == null){
            this.groupId = this.initialGroupId;
        }
        return this._groupId;
    }

    /**The group this sortedNode belongs to. */
    public get group(): Array<SortedNode>{
        return NodesSorter.instance.groups.get(this.groupId);
    }
}


