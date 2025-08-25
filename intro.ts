interface StorageService {
  setItem(key: string, value: string): void;
  getItem(key: string): string | null;
}

// Browser LocalStorage implementation
class LocalStorageService implements StorageService {
  setItem(key: string, value: string) {
    localStorage.setItem(key, value);
  }
  getItem(key: string) {
    return localStorage.getItem(key);
  }
}

// SessionStorage implementation
class SessionStorageService implements StorageService {
  setItem(key: string, value: string) {
    sessionStorage.setItem(key, value);
  }
  getItem(key: string) {
    return sessionStorage.getItem(key);
  }
}

// User Preferences service
class UserPreferences {
  constructor(private storage: StorageService) {}

  saveTheme(theme: string) {
    this.storage.setItem('theme', theme);
  }

  getTheme() {
    return this.storage.getItem('theme') || 'light';
  }
}

// Usage
const storage = new LocalStorageService();
const prefs = new UserPreferences(storage);

prefs.saveTheme('dark');
console.log(prefs.getTheme());

// ******************************************** //

// A simple decorator function that adds a timestamp to the class prototype

function CreatedAt<T extends { new(...args: any[]): {} }>(constructor: T) {
    return class extends constructor {
        createdAt = new Date();
    }
}


// A simple property decorator factory
function Min(limit: number) {
    return function (target: Object, propertyKey: string | symbol) {
        let value: number;

        Object.defineProperty(target, propertyKey, {
            get: () => value,
            set: (newVal: number) => {
                if (newVal < limit) {
                    throw new Error(`${propertyKey.toString()} must be at least ${limit}.`);
                }
                value = newVal;
            },
            enumerable: true,
            configurable: true,
        });
    };
}


@CreatedAt
class User {
    name: string;

    @Min(20)
    age: number;
    constructor(name: string, age: number) {
        this.name = name;
        this.age = age;
    }
}

// Now, instances of 'User' will have a 'createdAt' property
const newUser = new User("Alice", 20);
console.log(newUser);


function LogMethod(target: Object, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
        console.log(`[LOG]: Method '${propertyKey}' was called with arguments: ${JSON.stringify(args)}`);
      const result = originalMethod.apply(this, args);
        console.log(`Method '${propertyKey}' returned: ${result}`)
        return result;
    };
}

class Calculator {
    @LogMethod
    add(x: number, y: number): number {
        return x + y;
    }
}

const calc = new Calculator();
calc.add(5, 3);