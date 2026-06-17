import globals from "globals";

export default [
  {
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021,
        Mario: "writable",
        resources: "writable",
        input: "writable",
        level: "writable",
        sounds: "writable",
        music: "writable",
        canvas: "writable",
        ctx: "writable",
        vX: "writable",
        vY: "writable",
        vWidth: "writable",
        vHeight: "writable",
        player: "writable",
        updateables: "writable",
        fireballs: "writable",
        gameTime: "writable",
        // เพิ่มคลาส Global ของเกมมาริโอ้
        Pipe: "writable",
        Mushroom: "writable",
        Fireflower: "writable",
        Star: "writable",
        Fireball: "writable",
        Coin: "writable",
        Bcoin: "writable",
        Goomba: "writable",
        Koopa: "writable",
        Floor: "writable",
        Block: "writable",
        Rubble: "writable",
        Prop: "writable",
        Player: "writable",
        Flag: "writable",
        Level: "writable",
        GameState: "writable",
        Util: "writable",
        // ตัวแปรที่ใช้แบบ Global ในไฟล์เก่า
        px: "writable",
        py: "writable",
        i: "writable",
        j: "writable",
        ground: "writable",
        clouds: "writable",
        twoClouds: "writable",
        threeClouds: "writable",
        bHills: "writable",
        sHills: "writable",
        bushes: "writable",
        twoBushes: "writable",
        threeBushes: "writable",
        walls: "writable",
        coins: "writable",
        oneone: "writable",
        oneonetunnel: "writable"
      }
    },
    rules: {
      "no-unused-vars": "warn",
      "no-undef": "error",
      "no-console": "off",
      "semi": "off",
      "quotes": "off"
    }
  }
];


