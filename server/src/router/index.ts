import { Router } from "express";
import authRouter from '../modules/auth/auth.route.js'
import catalogRouter from '../modules/catalog/catalog.route.js'
import cartRouter from '../modules/cart/cart.route.js'
import discountRouter from '../modules/discount/discount.route.js'
import orderRouter from '../modules/order/order.route.js'
import { productReviewRouter, reviewRouter } from "../modules/review/review.route.js";
import adminOrderRoutes from "../modules/admin/admin-order.route.js";
import adminProductRoutes from "../modules/admin/admin-product.route.js";
import adminDiscountRoutes from "../modules/admin/admin-discount.route.js";
import adminStatsRoutes from "../modules/admin/admin-stats.route.js";
import adminReviewRoutes from "../modules/admin/admin-review.route.js";
const router=Router()

router.use('/auth',authRouter)
router.use('/',catalogRouter)
router.use('/products', productReviewRouter)   // /products/:slug/reviews
router.use('/reviews', reviewRouter)
router.use('/cart', cartRouter)
router.use('/discounts', discountRouter)
router.use('/orders', orderRouter)
router.use("/admin/orders", adminOrderRoutes);
router.use("/admin/products", adminProductRoutes);
router.use("/admin/discounts", adminDiscountRoutes);
router.use("/admin/stats", adminStatsRoutes);
router.use("/admin/reviews", adminReviewRoutes);

export default router