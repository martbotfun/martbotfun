import { AnchorProvider, Program, Idl } from "@coral-xyz/anchor";
import { PublicKey, Connection } from "@solana/web3.js";
import idl from "./martbot.json";

export const PROGRAM_ID = new PublicKey("7HiruH1DsGxCKYMvEj8QF6hgAVDGQa5texQu39SqDtxZ");
export const RPC = "https://api.devnet.solana.com";

export function getProgram(wallet: any) {
  const connection = new Connection(RPC, "confirmed");
  const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
  return new (Program as any)(idl as Idl, PROGRAM_ID, provider);
}
