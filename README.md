This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note:** The project is configured for **Yarn**. Please use `yarn` commands instead of `npm`.

## Step 1: Install dependencies

Run the following command once to install all project packages:

```sh
yarn install
```

## Step 2: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
yarn start
```

## Step 3: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
yarn android
```

## Step 4: Set the correct `BASE_URL`

Before making API calls, ensure that the backend server URL is correctly set.

Update the `BASE_URL` in the file:

```ts
/src/services/priceService.tsx
```

Replace the placeholder with the **actual IP address** or **localhost** (e.g. `http://192.168.1.5:5000`) where your backend is running:

```ts
const BASE_URL = 'http://<your-backend-ip>:<port>';
```

> 💡 If you're running the backend locally on the same network as your Android emulator/device, make sure to use the IP address of your host machine, not `localhost`.
