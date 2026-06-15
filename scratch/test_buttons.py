import sys
import time
from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        # Test Visiting Cards (Normal Product)
        print("--- Testing Visiting Cards (Normal Product) ---")
        try:
            page.goto("http://localhost:3000/products/visiting-card-300gsm")
            page.wait_for_load_state("networkidle")
            
            # Click "Customise and Add to Cart"
            btn = page.locator("button:has-text('Customise and Add to Cart')")
            btn.wait_for(state="visible", timeout=5000)
            btn.click()
            
            # Wait for modal
            page.wait_for_selector("text=Request Quote / Add to Cart")
            time.sleep(1) # Let animation finish
            
            # Find buttons in footer
            buttons = page.locator("div.p-6.border-t button").all()
            btn_texts = [b.inner_text().strip() for b in buttons]
            print(f"Buttons found for Visiting Cards: {btn_texts}")
            
            # Take screenshot
            page.screenshot(path="scratch/visiting_cards_modal.png")
            
            # Close modal by clicking X
            page.locator("button:has(svg)").first.click()
            time.sleep(1)
        except Exception as e:
            print(f"Error testing Visiting Cards: {e}")
            page.screenshot(path="scratch/error_visiting_cards.png")

        # Test Flyers (Quote Product)
        print("--- Testing Bulk Flyers (Quote Product) ---")
        try:
            page.goto("http://localhost:3000/products/bulk-flyers")
            page.wait_for_load_state("networkidle")
            
            # Click "Customise & Get Quote"
            btn = page.locator("button:has-text('Customise & Get Quote')")
            btn.wait_for(state="visible", timeout=5000)
            btn.click()
            
            # Wait for modal
            page.wait_for_selector("text=Request Quote / Add to Cart")
            time.sleep(1)
            
            # Find buttons in footer
            buttons = page.locator("div.p-6.border-t button").all()
            btn_texts = [b.inner_text().strip() for b in buttons]
            print(f"Buttons found for Bulk Flyers: {btn_texts}")
            
            # Take screenshot
            page.screenshot(path="scratch/bulk_flyers_modal.png")
        except Exception as e:
            print(f"Error testing Bulk Flyers: {e}")
            page.screenshot(path="scratch/error_bulk_flyers.png")
            
        browser.close()

if __name__ == "__main__":
    run()
