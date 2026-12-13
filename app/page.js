import Hero from "../components/Hero";
import OrderBuilder from "../components/OrderBuilder";

export default function Home() {
  return (
    <>
      <header className="site">
        <div className="wrap bar">
          <a className="brand" href="#top">Kijani Crumb</a>
          <nav aria-label="Main">
            <a href="#order">Build a box</a>
            <a href="#story">Our story</a>
            <a href="#visit">Visit</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <Hero />
        <OrderBuilder />

        <section id="story" className="story">
          <div className="wrap two">
            <h2>Two ovens, one family.</h2>
            <div>
              <p>
                Kijani Crumb started in 2019 when Wanjiru Kamau moved her grandmother&rsquo;s mandazi
                recipe out of a home kitchen and into a rented shop on Argwings Kodhek Road.
              </p>
              <p>
                Today there are two deck ovens, a team of nine, and one rule: nothing on the shelf is
                older than a day. Unsold bread goes to a children&rsquo;s home in Kibera every evening.
              </p>
            </div>
          </div>
        </section>

        <section id="visit" className="visit">
          <div className="wrap two">
            <div>
              <h2>Visit us</h2>
              <address>
                14 Argwings Kodhek Road, Kilimani
                <br />
                Nairobi, Kenya
              </address>
              <p>
                <a href="tel:+254700000000">+254 700 000 000</a>
                <br />
                <a href="mailto:hello@example.com">hello@example.com</a>
              </p>
            </div>
            <table className="hours">
              <tbody>
                <tr><th scope="row">Monday to Friday</th><td>6:00 am to 7:00 pm</td></tr>
                <tr><th scope="row">Saturday</th><td>6:00 am to 8:00 pm</td></tr>
                <tr><th scope="row">Sunday</th><td>7:00 am to 4:00 pm</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">&copy; 2026 Kijani Crumb Bakery. A fictional business built for a skills test.</div>
      </footer>
    </>
  );
}
