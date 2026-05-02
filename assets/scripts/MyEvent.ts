import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

/**自己包装的事件。全都是AI写的） */
@ccclass('MyEvent')
export class MyEvent<T extends (...args: any[]) => any> {
    /**
     * 数据成员：一个存储所有监听器函数的数组。
     * 它的类型是泛型 T 的数组。
     */
    private _listeners: T[] = [];

    /**
     * 函数成员：调用数组中的所有监听器函数。
     * 它的参数类型与泛型 T 的参数类型完全一致，保证了类型安全。
     * 
     * @param args - 传递给每个监听器函数的参数列表。
     */
    public emit(...args: Parameters<T>): void {
        // 使用 slice() 创建一个副本，以防在遍历过程中监听器数组被修改
        const listenersToCall = this._listeners.slice(); 
        for (const listener of listenersToCall) {
            listener(...args);
        }
    }

    /**
     * 添加一个监听器函数到数组中。
     * 
     * @param listener - 要添加的监听器函数。
     * @returns 返回 MyEvent 实例本身，以便进行链式调用。
     */
    public on(listener: T): this {
        if (this._listeners.indexOf(listener) === -1) {
            this._listeners.push(listener);
        }
        return this;
    }

    /**
     * 从数组中移除一个监听器函数。
     * 
     * @param listener - 要移除的监听器函数。
     * @returns 返回 MyEvent 实例本身，以便进行链式调用。
     */
    public off(listener: T): this {
        const index = this._listeners.indexOf(listener);
        if (index !== -1) {
            this._listeners.splice(index, 1);
        }
        return this;
    }
}


