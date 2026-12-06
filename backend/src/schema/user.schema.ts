import { pgTable, serial, varchar, text, timestamp, doublePrecision, integer, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    email: varchar("email", { length: 100 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    role: varchar("role", { length: 50 }).default("user").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull()
});

export const logins = pgTable("logins", {
    id: serial("id").primaryKey(),
    accessToken: text("access_token").notNull(),
    refreshToken: text("refresh_token").notNull(),
    loginAt: timestamp("login_at").defaultNow().notNull(),
    logOutAt: timestamp("logout_at").defaultNow().notNull()
});

export const products = pgTable("products", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    price: doublePrecision("price").notNull(),
    discountPercentage: doublePrecision("discount_percentage").default(0),
    rating: doublePrecision("rating").default(0),
    stock: integer("stock").default(0),
    brand: varchar("brand", { length: 100 }),
    category: varchar("category", { length: 100 }).notNull(),
    thumbnail: text("thumbnail"),
    isActive: boolean("is_active").default(true).notNull(),
    offer: varchar("offer", { length: 255 }),
    expiryDate: timestamp("expiry_date")
});

export const wishlist = pgTable("wishlist", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull()
});

export const cart = pgTable("cart", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const addresses = pgTable("addresses", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    fullName: varchar("full_name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 15 }).notNull(),
    addressLine1: varchar("address_line1", { length: 255 }).notNull(),
    addressLine2: varchar("address_line2", { length: 255 }),
    city: varchar("city", { length: 100 }).notNull(),
    state: varchar("state", { length: 100 }).notNull(),
    pincode: varchar("pincode", { length: 10 }).notNull(),
    isDefault: integer("is_default").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull()
});

export const orders = pgTable("orders", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    addressId: integer("address_id").references(() => addresses.id, { onDelete: "set null" }),
    totalAmount: doublePrecision("total_amount").notNull(),
    status: varchar("status", { length: 50 }).notNull().default("ordered"),
    isActive: boolean("is_active").notNull().default(true),
    txnId: varchar("txn_id", { length: 100 }).notNull(),
    paymentMethod: varchar("payment_method", { length: 20 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const orderItems = pgTable("order_items", {
    id: serial("id").primaryKey(),
    orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    quantity: integer("quantity").notNull(),
    price: doublePrecision("price").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    thumbnail: text("thumbnail")
});

export const orderStatuses = pgTable("order_statuses", {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 50 }).notNull().unique(),
    label: varchar("label", { length: 100 }).notNull(),
    color: varchar("color", { length: 20 }).notNull(),
    isStep: boolean("is_step").notNull().default(false),
    stepOrder: integer("step_order")
});

export const reviews = pgTable("reviews", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
});