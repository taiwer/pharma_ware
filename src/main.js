import {
	createSSRApp
} from "vue";
import App from "./App.vue";
import "./uni.scss";
import { createPinia } from "pinia";
import { guardCurrentPage } from "./utils/guards";

export function createApp() {
	const app = createSSRApp(App);
	const pinia = createPinia();

	app.use(pinia);
	app.mixin({
		onShow() {
			guardCurrentPage();
		}
	});

	return {
		app,
		pinia,
	};
}
