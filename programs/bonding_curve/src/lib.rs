use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, MintTo, Transfer};

declare_id!("E87JofWDhWkCaFXNvSnBJqYvmDu9WcwMpWeSJU7yyc1x");

#[program]
pub mod bonding_curve {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, name: String, symbol: String, base_price: u64, slope: u64) -> Result<()> {
        let curve = &mut ctx.accounts.curve;
        curve.authority = ctx.accounts.authority.key();
        curve.mint = ctx.accounts.mint.key();
        curve.supply = 0;
        curve.base_price = base_price;
        curve.slope = slope;
        curve.name = name;
        curve.symbol = symbol;
        curve.reserve = 0;
        Ok(())
    }

    pub fn buy(ctx: Context<Buy>, sol_amount: u64) -> Result<()> {
        let curve = &mut ctx.accounts.curve;
        // Rego = base + supply * slope
        let price = curve.base_price + (curve.supply * curve.slope);
        require!(price > 0, ErrorCode::InvalidPrice);
        let tokens_out = sol_amount * 1_000_000 / price.max(1);
        require!(tokens_out > 0, ErrorCode::TooSmall);

        // Transfer SOL ke vault
        let cpi = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            anchor_lang::system_program::Transfer {
                from: ctx.accounts.buyer.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        anchor_lang::system_program::transfer(cpi, sol_amount)?;

        // Mint token ke buyer
        let seeds = &[b"curve", curve.mint.as_ref(), &[ctx.bumps.curve]];
        let signer = &[&seeds[..]];
        let cpi_mint = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            MintTo {
                mint: ctx.accounts.mint.to_account_info(),
                to: ctx.accounts.buyer_ata.to_account_info(),
                authority: curve.to_account_info(),
            },
            signer,
        );
        token::mint_to(cpi_mint, tokens_out)?;

        curve.supply += tokens_out;
        curve.reserve += sol_amount;
        Ok(())
    }

    pub fn sell(ctx: Context<Sell>, token_amount: u64) -> Result<()> {
        let curve = &mut ctx.accounts.curve;
        let price = curve.base_price + (curve.supply * curve.slope);
        let sol_out = token_amount * price / 1_000_000;
        require!(sol_out <= curve.reserve, ErrorCode::NotEnoughReserve);

        // Burn / transfer token balik
        let cpi_transfer = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.seller_ata.to_account_info(),
                to: ctx.accounts.vault_ata.to_account_info(),
                authority: ctx.accounts.seller.to_account_info(),
            },
        );
        token::transfer(cpi_transfer, token_amount)?;

        // Kirim SOL balik
        **ctx.accounts.vault.try_borrow_mut_lamports()? -= sol_out;
        **ctx.accounts.seller.try_borrow_mut_lamports()? += sol_out;

        curve.supply -= token_amount;
        curve.reserve -= sol_out;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(init, payer = authority, space = 8 + 200, seeds = [b"curve", mint.key().as_ref()], bump)]
    pub curve: Account<'info, Curve>,
    pub mint: Account<'info, Mint>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Buy<'info> {
    #[account(mut, seeds = [b"curve", mint.key().as_ref()], bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut)]
    pub mint: Account<'info, Mint>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(mut)]
    pub buyer_ata: Account<'info, TokenAccount>,
    /// CHECK: vault SOL
    #[account(mut)]
    pub vault: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Sell<'info> {
    #[account(mut, seeds = [b"curve", mint.key().as_ref()], bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut)]
    pub mint: Account<'info, Mint>,
    #[account(mut)]
    pub seller: Signer<'info>,
    #[account(mut)]
    pub seller_ata: Account<'info, TokenAccount>,
    #[account(mut)]
    pub vault_ata: Account<'info, TokenAccount>,
    /// CHECK: vault SOL
    #[account(mut)]
    pub vault: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct Curve {
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub supply: u64,
    pub reserve: u64,
    pub base_price: u64,
    pub slope: u64,
    pub name: String,
    pub symbol: String,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid price")]
    InvalidPrice,
    #[msg("Amount too small")]
    TooSmall,
    #[msg("Not enough reserve")]
    NotEnoughReserve,
}
