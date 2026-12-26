
// import { NextResponse } from "next/server";
// import { connectDB } from "@/lib/mongodb";
// import { Product } from "@/models/Product";

// export async function GET() {
//   try {
//     await connectDB();

//     const products = await Product.find({
//       status: "active",
//     }).lean();

//     return NextResponse.json({
//       success: true,
//       data: products,
//     });
//   } catch (error) {
//     console.error("GET PRODUCTS ERROR:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to fetch products",
//       },
//       { status: 500 }
//     );
//   }
// }
