import { _decorator, Button, Component, Node } from 'cc';
import { Decoration } from '../decoration/Decoration';
import { PlayerController } from '../PlayerController';
const { ccclass, property } = _decorator;

/**
 * This class includes some functions to edit decorations.
 */
@ccclass('EditDial')
export class EditDial extends Component {
    @property({type: Button})
    public deleteBtn: Button;

    protected start(): void {
        Decoration.onSelectedChanged.on((selectedDec) => {
            if(this.deleteBtn != null){
                this.deleteBtn.interactable = selectedDec != null;
            }
        });
    }

    public deleteSelectedDecoration(){
        if(Decoration.selectedDecoration == null) return;

        Decoration.selectedDecoration.node.destroy();
        if(PlayerController.anyPlayer && Decoration.selectedDecoration.factory){
            PlayerController.anyPlayer.balance += Decoration.selectedDecoration.factory.price;
        }
    }
}
