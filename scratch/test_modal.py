import sys
import time
from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        print("--- Testing Volume Pricing Modal ---")
        try:
            page.goto("http://localhost:3000/products/visiting-card-300gsm")
            page.wait_for_load_state("networkidle")
            
            # Click "View Volume Pricing"
            btn = page.locator("button:has-text('View Volume Pricing')")
            btn.wait_for(state="visible", timeout=5000)
            btn.click()
            
            # Wait for modal
            page.wait_for_selector("text=Volume Discount Pricing")
            time.sleep(1) # Let animation finish
            
            # Verify unit price card is rendered
            unit_price_card = page.locator("text=Your Unit Price")
            unit_price_card.wait_for(state="visible", timeout=3000)
            print("Current Unit Price summary card found!")
            
            # Verify scrollable rows are rendered
            rows_container = page.locator("div.max-h-\\[220px\\]")
            rows_container.wait_for(state="visible", timeout=3000)
            print("Scrollable pricing tiers container found!")
            
            # Take screenshot of the new beautiful modal
            page.screenshot(path="scratch/volume_pricing_modal_new.png")
            print("Screenshot saved to scratch/volume_pricing_modal_new.png")
            
        except Exception as e:
            print(f"Error testing volume pricing modal: {e}")
            page.screenshot(path="scratch/error_volume_pricing_modal.png")
            
        browser.close()

if __name__ == "__main__":
    run()
