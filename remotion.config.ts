import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCrf(18);
Config.setColorSpace('bt709');
if (process.env.CHROME) Config.setBrowserExecutable(process.env.CHROME);
