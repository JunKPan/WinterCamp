import { _decorator, Component, director, Node, native } from 'cc';
import { Decoration, DecorationFactory } from './decoration/Decoration';
import { SaveData } from './SaveData';
import { PlayerController } from './PlayerController';
const { fileUtils } = native;
const { ccclass, property } = _decorator;

@ccclass('Save')
export class Save {
    public static saveFileName: string = "saveData";
    public static get savePath(): string{
        return fileUtils.getWritablePath() + this.saveFileName + ".json";
    }

    /**
     * It records the following info into a file.
     * - The balance of the first player in the current scene.
     * - All the decorations in the current scene. 
     */
    public static save(){
        console.log("Start saving.");
        const saveData = new SaveData();

        console.log("Try to save balance.");
        if(PlayerController.anyPlayer)
            saveData.balance = PlayerController.anyPlayer.balance;

        console.log("Try to save decorations info.");
        saveData.decorations = director.getScene().getComponentsInChildren(Decoration);

        const data = JSON.stringify(saveData);
        console.log(`Saved data generation complete: \n${data}`);
        fileUtils.writeStringToFile(data, this.savePath);

        console.log(`Save game to ${this.savePath} completed.`);
    }

    /**
     * Loads the save data.
     */
    public static load(){
        console.log("Try to load save data.");
        if (fileUtils.isFileExist(this.savePath)) {
            // Parse the JSON string into a SaveData instance.
            const loadedData: SaveData = JSON.parse(fileUtils.getStringFromFile(this.savePath));
            console.log(`Save data parsed as: \n${loadedData}`);

            // Get balance from the data.
            console.log("Try to load balance.");
            if(PlayerController.anyPlayer)
                PlayerController.anyPlayer.balance = loadedData.balance;

            // Get decorations' info from the data.
            console.log("Try to log decorations.");
            for(const decorationJSON of loadedData.decorations){
                // Find the factory the decoration belongs to, 
                // and let the factory instantiate it.
                const factoryName = decorationJSON.factoryName as string;
                console.log(`Now loading decoration whose factoryName is ${factoryName}.`);
                if(factoryName){
                    const factory = DecorationFactory.getFactoryByName(factoryName);
                    factory.instantiateAndDo((node) => {
                        // Let the decoration initialize itself with the data.
                        if(node){
                            const decoration = node.getComponent(Decoration);
                            if(decoration)
                                decoration.initializeFromJSON(decorationJSON);
                            else
                                console.warn(`Instantiated decoration does not have a Decoration component. \n${decorationJSON}`);
                        }
                        else{
                            console.warn(`Instantiated node is null while loading decoratoin: \n${decorationJSON}`);
                        }   
                    });
                }
                else{
                    console.warn(`Can not get factoryName from a decoration's save data.\n${decorationJSON}`);
                }
            }

            console.log(`Load game from ${this.savePath} completed.`);
        }
        else{
            console.warn(`Can not find save file at ${this.savePath}.`);
        }
    }
}


