import { NextResponse } from "next/server";
import postgres from "postgres";
export const dynamic = "force-dynamic";
export async function GET(){
if(!process.env.DATABASE_URL)return NextResponse.json({ok:false,database:"not_configured"},{status:503});
const sql=postgres(process.env.DATABASE_URL,{max:1,connect_timeout:5});
try{await sql.unsafe("select 1");return NextResponse.json({ok:true,database:"connected",service:"travel-search-platform"});}
catch{return NextResponse.json({ok:false,database:"unavailable"},{status:503});}
finally{await sql.end({timeout:2});}
}
