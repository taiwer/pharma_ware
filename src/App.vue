<script>
import { bootstrapLogin } from './utils/session';

export default {
	onLaunch() {
		bootstrapLogin();
	},
	onShow() {
		bootstrapLogin();
	}
};
</script>
