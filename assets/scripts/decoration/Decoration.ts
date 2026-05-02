import { _decorator, Canvas, Component, director, EventTouch, ImageAsset, input, Input, instantiate, Node, Prefab, resources, SpriteFrame, Texture2D, UITransform, Vec2, Vec3 } from 'cc';
import { MainCamera } from '../MainCamera';
import { nullOrNotInScene } from '../Tools';
import { MyEvent } from '../MyEvent';
import { PlayerController } from '../PlayerController';
const { ccclass, property } = _decorator;

@ccclass('Decoration')
export abstract class Decoration extends Component {
    protected start(): void {
        this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    }

    // TODO: Remove this decoration from scene save file.
    protected onDestroy(): void {
        if(Decoration.selectedDecoration == this){
            Decoration.selectedDecoration = null;
        }
    }


    
    /**
     * The type of decoration this decoration will be regarded as. 
     * First assigned in the functions the exact `DecorationFactory` instance 
     * uses to instantiate decorations.
     */
    public factory: DecorationFactory;

    

    /**
     * Whether player is able to edit the decorations or not.
     */
    public static get isInEditMode(): boolean{
        return Decoration._isInEditMode;
    }
    public static set isInEditMode(value: boolean){
        if(value == false){
            Decoration._selectedDecoration = null;
        }
        Decoration._isInEditMode = value;
    }
    private static _isInEditMode: boolean = false;



    /**
     * Whether the decoration is selected in edit mode or not.  
     * 
     * Only one instance's `isSelected` can be `true` at the same time. 
     * An instance's `isSelected` field will automatically turn into `false` 
     * if there are other instances trying to set their `isSelected` as `true`. 
     */
    public get isSelected(): boolean{
        return Decoration.selectedDecoration == this;
    }
    public set isSelected(value: boolean){
        const previousDec: Decoration = Decoration.selectedDecoration;

        if(value){
            Decoration.selectedDecoration = this;
        }
        else if(Decoration.selectedDecoration == this){
            Decoration.selectedDecoration = null;
        }

        if(previousDec != Decoration.selectedDecoration){
            Decoration.onSelectedChanged.emit(Decoration.selectedDecoration);
        }
    }
    private static _selectedDecoration: Decoration;

    /**
     * What it says on the tin. Returns `null` if no decoration is selected, or not in edit mode.
     */
    public static get selectedDecoration(): Decoration{
        return Decoration._selectedDecoration;
    }
    private static set selectedDecoration(value: Decoration){
        Decoration._selectedDecoration = value;
    }

    /**
     * The "onSelected" event. The functions in this field will be called 
     * whenever the selected decoration is changed.
     * 
     * The new selected decoration will be passed as parameter of these functions.
     */
    public static get onSelectedChanged(): MyEvent<(dec: Decoration) => void>{
        return this._onSelectedChanged;
    }
    public static _onSelectedChanged: MyEvent<(dec: Decoration) => void> = new MyEvent<(dec: Decoration) => void>();



    private onTouchStart(event: EventTouch){
        if(Decoration.isInEditMode){
            this.isSelected = true;
        }
    }

    private onTouchMove(event: EventTouch){
        if(this.isSelected){
            // Make the decoration follow the touch location.
            this.node.setWorldPosition(MainCamera.instance.screenToWorld(event.getLocation()));
        }

        if(!Decoration.isInEditMode){
            if(PlayerController.anyPlayer){
                PlayerController.anyPlayer.onTouchMove(event);
            }
        }
    }

    private onTouchEnd(event: EventTouch){
        if(!Decoration.isInEditMode){
            if(PlayerController.anyPlayer){
                PlayerController.anyPlayer.onTouchEnd(event);
            }
        }
    }

    private onTouchCancel(event: EventTouch){
        this.onTouchEnd(event);
    }


    
    /**
     * Subclass should override this function if needed. 
     * You can use `...super.toJSON()` to inherit superclass's definition. 
     * 
     * **Note that the returned object must have a key named "factoryName" 
     * which has a string value.** Otherwise it won't be correctly loaded.
     */
    public toJSON(){
        return {
            factoryName: this.factory.constructor.name,
            positionX: this.node.worldPositionX,
            positionY: this.node.worldPositionY
        }
    }

    /**
     * Initialize the decoration by `json`.  
     * Subclass should override this function if needed. 
     * @param json It's not a string, but an object whose type is 
     * the same with what `toJSON()` returns.
     */
    public initializeFromJSON(json: any){
        const positionX = json.positionX as number;
        const positionY = json.positionY as number;
        if(positionX && positionY){
            this.node.setWorldPosition(positionX, positionY, 0);
        }
    }
}





/**
 * I decided to use factory pattern to create decorations.  
 * Each kind of decoration corresponds to a factory.  
 * 
 * Generally all the DecorationFactory instances can be accessed by `DecorationFactory.factories`
 * (Though it doesn't matter to create a new instance whenever you need).
 */
export abstract class DecorationFactory {
    /**Includes the factories of all the subclasses of DecorationFactory. */
    public static factories: Map<{new(): DecorationFactory}, DecorationFactory> = new Map();

    /**
     * For example, if you call `getFactoryByName("TreeFactory")`, it will return the 
     * `TreeFactory` instance of `DecorationsFactory.factories`.
     */
    public static getFactoryByName(name: string): DecorationFactory{
        this.factories.forEach((value, key) => {
            if(value.constructor.name == name)
                return value;
        });
        return null;
    }

    /**
     * Note that `typeName` will be used to search the corresponding prefab file and icon file.  
     * So make sure these files' name are the same with `typeName`.
     * 
     * That's to say, the paths of each file are:
     * - prefab: decorations/prefabs/${typeName}
     * - icon: decorations/icons/${typeName}
     */
    public abstract readonly typeName: string;

    public abstract readonly price: number;

    public abstract readonly genre: DecorationGenre;

    /**
     * This attribute doesn't promise that the icon is already loaded.
     * If you want to make sure the icon is loaded, use `loadIconAndDo()` instead.
     */
    protected _icon: SpriteFrame;

    /**
     * This function first checks if `icon` is loaded. if not, it will first load it.
     * Then, this function passes the loaded icon to its parameter `func`, as `func`'s parameter.
     * @param func Do what you want to do with the loaded icon. If the icon is already loaded, 
     * `func` will be immediately executed. Otherwise, the execution will be put off until the icon is loaded.
     */
    public loadIconAndDo(func: (icon: SpriteFrame) => void){
        if(this._icon == null){
            resources.load(`decorations/icons/${this.typeName}`, ImageAsset, (err, imageAsset) =>{
                if(err){
                    console.error(`Failed to load icon of ${this.typeName}.\n${err.message}`);
                }
                const texture = new Texture2D();
                texture.image = imageAsset;
                this._icon = new SpriteFrame();
                this._icon.texture = texture;
                func(this._icon);
            });
        }
        else{
            func(this._icon);
        }
    }

    /**
     * The default prefab cache of this decoration.
     */
    protected _prefabCache: Prefab;

    protected loadPrefabAndDo(func: (prefab: Prefab) => void, prefabName: string = this.typeName){
        if(this._prefabCache == null){
            resources.load(`decorations/prefabs/${prefabName}`, Prefab, (err, prefab)=>{
                if(err){
                    console.error(`Failed to load a decoration resource named as ${prefabName}.\n${err.message}`);
                }
                this._prefabCache = prefab;
                func(this._prefabCache);
            });
        }
        else{
            func(this._prefabCache);
        }
    }

    protected static _tempParentOfDecorations: Node;
    /**
     * Default parent of instantiated decorations, 
     * which is the first `Canvas` instance in the scene.
     */
    protected static get _parentOfDecorations(): Node{
        if(nullOrNotInScene(this._tempParentOfDecorations)){
            const canvas = director.getScene().getComponentInChildren(Canvas);
            if(canvas != null){
                this._tempParentOfDecorations = canvas.node;
            }
        }
        return this._tempParentOfDecorations;
    }
    
    /**
     * This function is used to instantiate corresponding deocration prefab.  
     * Subclasses should override this function if needed.
     * @param prefabName Load the prefab at decorations/prefabs/${prefabName}. Its default value is `typeName`.
     * @param func Do what you want to do with the instantiated node.
     */
    public instantiateAndDo(func: (node: Node) => void, prefabName: string = this.typeName){
        this.loadPrefabAndDo((prefab) => {
            if(prefab == null) return;
            const node = this.instantiateDecoration(prefab);
            func(node);
        }, prefabName);
    }

    /**
     * This function is used to instantiate corresponding deocration prefab.  
     * Subclasses should override this function if needed.
     */
    public instantiateAsync(prefabName: string = this.typeName): Promise<Node>{
        return new Promise<Node>((resolve, reject) => {
            this.loadPrefabAndDo((prefab) => {
                if(prefab == null){
                    reject(new Error("Decoration prefab is null."));
                }
                else{
                    const node = this.instantiateDecoration(prefab);
                    resolve(node);
                }
            }, prefabName);
        });
    }

    /**
     * Instantiate and initialize a decoration. The instantiated decoration 
     * will be regardes as the type that corresponds to the caller's type.
     * @param prefab The prefab pf the decoration.
     * @returns The instantiated decoration.
     */
    protected instantiateDecoration(prefab: Prefab): Node{
        const node = instantiate(prefab);
        node.setParent(DecorationFactory._parentOfDecorations);
        const deco = node.getComponent(Decoration);
        if(deco){
            deco.factory = this;
        }
        return node;
    }
}





/**
 * A decorator used on DecorationFractory's subclass.
 */
export function decorationFactory<T extends {new(): DecorationFactory}>(constructor: T){
    DecorationFactory.factories.set(constructor, new constructor());
    return constructor;
}

export enum DecorationGenre{
    Nature,
    Manmade
}