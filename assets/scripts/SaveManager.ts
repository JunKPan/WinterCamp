import { _decorator, Component, Node } from 'cc';
import { Save } from './Save';
const { ccclass, property } = _decorator;

@ccclass('SaveManager')
export class SaveManager extends Component {
    start() {
        Save.load();
    }

    public save(){
        Save.save();
    }
}


