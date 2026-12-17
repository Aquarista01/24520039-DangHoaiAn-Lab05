import { connect } from './store.js';
import { appFor } from './app.js';
const app = appFor(process.env.VOTER_TOKENS?.split(','));
await connect(process.env.MONGODB_URI);
app.listen(process.env.PORT || 3000, () => console.log('Reel server ready'));
