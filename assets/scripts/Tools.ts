import { _decorator, Component, director, Node } from 'cc';
const { ccclass, property } = _decorator;

export function nullOrNotInScene<T extends Component | Node>(target: T): boolean{
    if(target == null)
        return true;
    if(target instanceof Component)
        return target.node.scene != director.getScene();
    else if(target instanceof Node)
        return target.scene != director.getScene();

    // Avoid returning undefined.
    return true;
}
