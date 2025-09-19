// Import all services
import { authService } from './authService';
import { designerService } from './designerService';
import { designService } from './designService';
import { earningService } from './earningService';
import { imageService } from './imageService';
import { userService } from './userService';
import { notificationService } from './notificationService';
import { bankTransactionService } from './bankTransactionService';
import { dashboardService } from './dashboardService';
import { folderStyleService } from './folderStyleService';

// Export individual services
export { authService } from './authService';
export { designerService } from './designerService';
export { designService } from './designService';
export { earningService } from './earningService';
export { imageService } from './imageService';
export { userService } from './userService';
export { notificationService } from './notificationService';
export { bankTransactionService } from './bankTransactionService';
export { dashboardService } from './dashboardService';
export { folderStyleService } from './folderStyleService';

// Export default object with all services
export default {
  auth: authService,
  designer: designerService,
  design: designService,
  earning: earningService,
  image: imageService,
  user: userService,
  notification: notificationService,
  bankTransaction: bankTransactionService,
  dashboard: dashboardService,
  folderStyle: folderStyleService,
};