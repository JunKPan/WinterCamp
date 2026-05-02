import { _decorator, Component, Node } from 'cc';
import { Decoration, decorationFactory, DecorationFactory, DecorationGenre } from './Decoration';
const { ccclass, property } = _decorator;

/**
 * Tree can generate flakes overtime.
 */
@ccclass('Tree')
export class Tree extends Decoration {

}

@decorationFactory
export class TreeFactory extends DecorationFactory {
    public typeName: string = "Tree";
    public price: number = 10;
    public genre: DecorationGenre = DecorationGenre.Nature;
}
