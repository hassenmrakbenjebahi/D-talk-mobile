// Import all services
import { authService } from './authService';
import { designerService } from './designerService';
import { designService } from './designService';

// Export individual services
export { authService } from './authService';
export { designerService } from './designerService';
export { designService } from './designService';

// Export default object with all services
export default {
  auth: authService,
  designer: designerService,
  design: designService,
};