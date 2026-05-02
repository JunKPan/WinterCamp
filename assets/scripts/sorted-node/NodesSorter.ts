import { _decorator, Canvas, Component, director, Node } from 'cc';
import { nullOrNotInScene } from '../Tools';
import { SortedMap } from './SortedMap';
import { SortedNode } from './SortedNode';
const { ccclass, property } = _decorator;

@ccclass('NodesSorter')
export class NodesSorter extends Component {
    // ----------------
    // Singleton Pattern.
    // ----------------
    private static _instance: NodesSorter;
    public static get instance(): NodesSorter{
        if(nullOrNotInScene(this._instance)){
            this._instance = director.getScene().getComponentInChildren(NodesSorter);
        }
        if(nullOrNotInScene(this._instance)){
            console.warn("There must be one instance of NodesSorter to sort the nodes.");
        }
        return this._instance;
    }


    // ----------------
    // Sort The Nodes Every Frame.
    // ----------------
    protected update(dt: number): void {
        this.sortNodesAsNeeds();
    }


    // ----------------
    // Sorting Functions.
    // ----------------
    private _groups: SortedMap<Array<SortedNode>> = new SortedMap();
    public get groups(){
        return this._groups;
    }

    /**
     * A map, uses groupId as keys. `_needsToSort[key]` returns a boolean, indicates whether the group need to be sorted or not.
     */
    private _needsToSort: Map<number, boolean> = new Map();

    /**
     * Call this function to tell the sorter that a group needs to be sort.
     * @param groupId The group needs to be sort.
     */
    public needToSortGroup(groupId: number){
        if(!this.groups.has(groupId)) return;
        this._needsToSort[groupId] = true;
    }

    /**
     * Nodes that are "upper", will be at the front of the group.
     */
    private sortOneGroup(groupId: number){
        const group = this.groups.get(groupId);
        if(group == null) return;
        group.sort((a, b) => b.node.worldPositionY - a.node.worldPositionY);
    }

    /**
     * Traverse all the groups, check if it needs to be sorted. If it does, then sort it.
     */
    private sortNodesAsNeeds(){
        let isNeedsToSort = false;
        this.groups.forEach((group, groupId) => {
            if(this._needsToSort[groupId]){
                isNeedsToSort = true;
                this.sortOneGroup(groupId);
                this._needsToSort[groupId] = false;
            }
        });
        if(isNeedsToSort){
            this.setSiblingIndexForNodes();
        }
    }

    private _parentOfNodes: Node;
    public set parentOfNodes(value: Node){
        this._parentOfNodes = value;
    }
    /**
     * All the `SortedNode` instances' parent will be this field.  
     * It uses the first `Canvas` instance in the scene as parent by default.
     */
    public get parentOfNodes(): Node{
        if(this._parentOfNodes == null){
            this._parentOfNodes = director.getScene().getComponentInChildren(Canvas).node;
        }
        return this._parentOfNodes;
    }

    /**
     * Sets the sibling indexes for all the `SortedNode` instances by the order of `groups`.
     */
    private setSiblingIndexForNodes(){
        let i = 0;
        this.groups.forEach((group, groupId) => {
            for(const sortedNode of group){
                sortedNode.node.setParent(this.parentOfNodes);
                sortedNode.node.setSiblingIndex(i++);
            }
        });
    }
}
