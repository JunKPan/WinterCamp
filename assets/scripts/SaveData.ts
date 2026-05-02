import { _decorator, Component, Node } from 'cc';
import { Decoration } from './decoration/Decoration';
const { ccclass, property } = _decorator;

@ccclass('SaveData')
export class SaveData {
    public balance: number = 0;

    public decorations: any[] = [];

    public toJSON(){
        return {
            balance: this.balance,
            decorations: this.decorations
        }
    }
}
