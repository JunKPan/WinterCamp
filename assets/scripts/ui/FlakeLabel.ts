import { _decorator, Component, director, Label, Node } from 'cc';
import { PlayerController } from '../PlayerController';
import { nullOrNotInScene } from '../Tools';
const { ccclass, property } = _decorator;

/**
 * This is the UI used to show the balance of flakes.
 */
@ccclass('FlakeLabel')
export class FlakeLabel extends Component {
    @property({type: Label})
    public label: Label;

    protected start(): void {
        // Update the label that shows the balance of flakes on balance changed.
        if(PlayerController.anyPlayer){
            PlayerController.anyPlayer.onBalanceChanged.on((old, current) => {
                if(this.label){
                    this.label.string = current.toFixed(0);
                }
            });
        }
    }
}


