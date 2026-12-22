## [0.48.0](https://github.com/aragon/app-backend/compare/v0.47.2...v0.48.0) (2026-12-21)

### Features

* **APP-1580:** Implement accounts valuation API returning TVL ([#1742](https://github.com/aragon/app-backend/issues/1742)) ([0e5a45e](https://github.com/aragon/app-backend/commit/0e5a45e41d221b9b9fc7169551356b2d0b513300))

### Bug Fixes

* **APP-1619:** Retry transfer crawl until a new Safe's creation block is indexed ([#1748](https://github.com/aragon/app-backend/issues/1748)) ([402cf11](https://github.com/aragon/app-backend/commit/402cf11bbe12d2e11c47431a06264bca7bd99bbb))
* Recognise Safes behind a proxy 1.0.0 ([#1749](https://github.com/aragon/app-backend/issues/1749)) ([a37cc17](https://github.com/aragon/app-backend/commit/a37cc178ca91cd6f5f6d059698b380b1947d8db8))
* return the proposal's network and DAO address with votes ([#1747](https://github.com/aragon/app-backend/issues/1747)) ([b2a5de3](https://github.com/aragon/app-backend/commit/b2a5de3eabd62c27b990547ffc37380c89d69679))
## [0.47.2](https://github.com/aragon/app-backend/compare/v0.47.1...v0.47.2) (2026-12-14)

### Bug Fixes

* check proposal creation against the proposer threshold ([#1736](https://github.com/aragon/app-backend/issues/1736)) ([2446b3a](https://github.com/aragon/app-backend/commit/2446b3adaf3817cad6bcbfb2a6412c63b3ab9a48))
* resolve Safe proxy properly ([#1737](https://github.com/aragon/app-backend/issues/1737)) ([413ba20](https://github.com/aragon/app-backend/commit/413ba20e523025f641089705fe383a3aec89ea05))
## [0.47.1](https://github.com/aragon/app-backend/compare/v0.47.0...v0.47.1) (2026-12-09)

### Bug Fixes

* **APP-1519:** Show a newly proposed Safe transaction in the workspace right away ([#1731](https://github.com/aragon/app-backend/issues/1731)) ([613b6cc](https://github.com/aragon/app-backend/commit/613b6cc9d18be0a14e266b4e1d47c408ff41db11))
* enable robinhood chain for safes ([#1733](https://github.com/aragon/app-backend/issues/1733)) ([3392c83](https://github.com/aragon/app-backend/commit/3392c831193e50a1b694afe8bd0c47c20bf7c20a))
## [0.47.0](https://github.com/aragon/app-backend/compare/v0.46.0...v0.47.0) (2026-12-07)

### Features

* **APP-1572:** Register workspace Safes for tracking through a public API ([#1722](https://github.com/aragon/app-backend/issues/1722)) ([909f6a0](https://github.com/aragon/app-backend/commit/909f6a0acb4da12a0f18bfd75ca73efa46e20b0f))
* **APP-1575:** Mark Safe assets complete only once every balance is stored ([#1725](https://github.com/aragon/app-backend/issues/1725)) ([1f738f9](https://github.com/aragon/app-backend/commit/1f738f92bf6363dd470f51489fbccadd7bdc476e))
* **APP-1577:** Limit workspace Safe registrations per caller IP ([#1723](https://github.com/aragon/app-backend/issues/1723)) ([83be222](https://github.com/aragon/app-backend/commit/83be222a59817403e99574026f500b13378c3a48))

### Bug Fixes

* **APP-1576:** Report partial transaction coverage when a Safe's history backfill hits the page cap ([#1726](https://github.com/aragon/app-backend/issues/1726)) ([d00dd44](https://github.com/aragon/app-backend/commit/d00dd4416d11376209a72d76d81bdac70c4986a7))
## [0.46.0](https://github.com/aragon/app-backend/compare/v0.45.0...v0.46.0) (2026-11-30)

### Features

* add simulation of safe actions ([#1718](https://github.com/aragon/app-backend/issues/1718)) ([0a4c368](https://github.com/aragon/app-backend/commit/0a4c36845905e40c2e5c7447091a739a37f937ee))
## [0.45.0](https://github.com/aragon/app-backend/compare/v0.44.0...v0.45.0) (2026-11-23)

### Features

* **APP-1461:** link Telegram notifications to the app a subscription came from ([a82a605](https://github.com/aragon/app-backend/commit/a82a6052c53d6b855f0cc90b29f31cc673016165))
* **APP-1479:** track the native token a Safe sends out as withdraw transactions ([#1703](https://github.com/aragon/app-backend/issues/1703)) ([42324bc](https://github.com/aragon/app-backend/commit/42324bcff574764d51269db98c1cc8663e79830e))
* **APP-1501:** leave out testnet DAOs except Sepolia and share the page metadata helper ([073396b](https://github.com/aragon/app-backend/commit/073396be14ee4ab38027eece73f49c3c58896251))
* **APP-1501:** suggest the DAOs a wallet created or is a member of for workspaces ([99bddf1](https://github.com/aragon/app-backend/commit/99bddf142819206b8871a3302612c938db6e063e))
* **workspace:** read the workspace queries with GET on v3, with plugin and governance lists ([045c5c2](https://github.com/aragon/app-backend/commit/045c5c2794173300068c4f92a5a8175f8108690d))

### Bug Fixes

* **APP-1417:** build lock member indexes and pass interface types as a list ([5ab0488](https://github.com/aragon/app-backend/commit/5ab048842e47c8def4890cffd29295934fb5e2a8))
* **APP-1417:** count token, ve and lock-to-vote voters in the workspace to-do ([83082d6](https://github.com/aragon/app-backend/commit/83082d69430cc04a2200d2ec7abb1610905b28d9))
* **APP-1435:** apply the crawl address and full topic filter in receipt mode ([dcede1a](https://github.com/aragon/app-backend/commit/dcede1ac36274c58b96096784d09c7739e74dcbc))
* **APP-1435:** drop the junk transfers migration from the deploy ([6d71914](https://github.com/aragon/app-backend/commit/6d7191421479ac8367f07c8f651e3ad961fdac18))
* **APP-1435:** match the crawl topics in receipt mode and keep only tracked Safes ([0b464ff](https://github.com/aragon/app-backend/commit/0b464ff5cc5f44058b33d55a4b7656a84e45e50b))
* **APP-1435:** remove junk transfers and skip asset syncs for non holders ([f35a45a](https://github.com/aragon/app-backend/commit/f35a45af0a271d462756b6a4e9e0d193e5d14066))
* **APP-1435:** save transfers only for DAOs and tracked Safes ([1a3d234](https://github.com/aragon/app-backend/commit/1a3d234ba7110762018fa98cdd93d359e62d2a91))
* **APP-1501:** suggest DAOs on every testnet ([cead934](https://github.com/aragon/app-backend/commit/cead9340c7de523b3352cecd3b65af03325213f0))
## [0.44.0](https://github.com/aragon/app-backend/compare/v0.43.0...v0.44.0) (2026-11-18)

### Features

* **APP-1390:** drop member ENS names from the backend ([77ae7ad](https://github.com/aragon/app-backend/commit/77ae7ad855d5f742c754dfcca4868c4af9086c0b))
* **APP-1436:** Simulate pending Safe transactions with Tenderly ([#1695](https://github.com/aragon/app-backend/issues/1695)) ([de98bd4](https://github.com/aragon/app-backend/commit/de98bd4f43758b316fb5a38cd8a82c39f54b2bdc))

### Bug Fixes

* **APP-1390:** drop member avatars and the last member ENS leftovers ([47b801e](https://github.com/aragon/app-backend/commit/47b801e7f55d8311cc11e2dea276e2d1db290983))
* **APP-1390:** remove stored member ENS names and the unused avatar lookups ([7690cc8](https://github.com/aragon/app-backend/commit/7690cc854c898f629f51ca8515e478e076d2a4b4))
* **APP-1390:** search votes by voter address ([#1698](https://github.com/aragon/app-backend/issues/1698)) ([1c5f05e](https://github.com/aragon/app-backend/commit/1c5f05efe6c851820024aaf2a3573074eecb54a1))
* **APP-1417:** build lock member indexes and pass interface types as a list ([1e624da](https://github.com/aragon/app-backend/commit/1e624da419dc64434dd710746f1a4ab51b076980))
* **APP-1417:** count token, ve and lock-to-vote voters in the workspace to-do ([2a2fa0c](https://github.com/aragon/app-backend/commit/2a2fa0c3d071e6bfe5d243f44a95981ef1dca55a))
* **APP-1460:** skip plugin repos registered without a subdomain ([d4a6686](https://github.com/aragon/app-backend/commit/d4a6686e965a526effbbcfa6eceb2cb7a8a3b3bf))
## [0.43.0](https://github.com/aragon/app-backend/compare/v0.42.0...v0.43.0) (2026-11-10)

### Features

* **APP-1370:** check the Tenderly budget before every paid simulation ([3d0f63d](https://github.com/aragon/app-backend/commit/3d0f63d144eeae234cab5a4f4c45bbaeba5d97ac))
* **APP-1370:** reuse recent Tenderly results so repeated simulations pay once ([7634a55](https://github.com/aragon/app-backend/commit/7634a55e686abe6a6b765e21d23cde5915ed3c9d))
* **APP-1370:** tell if the saved proposal simulation matches the current actions ([34543d0](https://github.com/aragon/app-backend/commit/34543d00765a2ac6d089bdc03e44d6248a20de81))
* **APP-1413:** Add proposal slug to transaction feeds ([3417967](https://github.com/aragon/app-backend/commit/3417967b82c5a329eefc05112cd6162df30d8899))
* **APP-1421:** add tenderly budget usage gauges to the dao service metrics ([661fbb4](https://github.com/aragon/app-backend/commit/661fbb41cfd661ae90f86f9939d3bc9054ae0b9e))
* **APP-1421:** count tenderly charges, refusals and failed budget checks ([6a5034f](https://github.com/aragon/app-backend/commit/6a5034fa4140fe0d3d710bebb7c36ac0e5be6633))
* **APP-1423:** show pending Safe transactions in the workspace transactions feed ([05a8bae](https://github.com/aragon/app-backend/commit/05a8baeb3fbc85a6025715baedae85148e4ab46c))
* **APP-1423:** store executed Safe transactions as transaction rows with their nonce ([e1593f8](https://github.com/aragon/app-backend/commit/e1593f803df4b7bf6969c7445a174cbe2c52c226))

### Bug Fixes

* **APP-1370:** always return the tenderly link on a saved simulation ([1f007cd](https://github.com/aragon/app-backend/commit/1f007cdcf89136b67c8e9c6eb9d0e96090e6b99a))
* **APP-1370:** check the deadline before using the tenderly budget ([82ce059](https://github.com/aragon/app-backend/commit/82ce0594a040081b4aa12b38568a1f7494045c70))
* **APP-1370:** log the error when the tenderly budget check fails ([65405e6](https://github.com/aragon/app-backend/commit/65405e6ccf333e664e8b01d92233daf593a66e4e))
* **APP-1370:** never charge an expired simulation, answer before the socket closes and log refusals ([023a4d8](https://github.com/aragon/app-backend/commit/023a4d85945d179e833c75d0fafd5a4f39c34a50))
* **APP-1370:** return the saved proposal simulation after an edit ([9a461f5](https://github.com/aragon/app-backend/commit/9a461f5d51cbc40293f6e7500d620c1057b1f5c4))
* **APP-1404:** clear member ENS on resolver errors from the error data and log lookup failures ([6ecf30e](https://github.com/aragon/app-backend/commit/6ecf30ea74c09487667def7478b2285f3e060cf4))
* **APP-1404:** clear member ENS when the resolver always reverts ([2bf2f1a](https://github.com/aragon/app-backend/commit/2bf2f1a3bff52d4e1a8a5db558668e62cbeb63af))
* **APP-1404:** resolve DAO ENS through the Universal Resolver so dao.eth works after ENSv2 ([036a200](https://github.com/aragon/app-backend/commit/036a20043ba1cad2fdef47f0d9c7a447545240bc))
* **APP-1404:** resolve member ENS with lookupAddress so ENSv2 names stay ([bb8d7c9](https://github.com/aragon/app-backend/commit/bb8d7c99c04d546c2c32c47757a49376375f1472))
* **APP-1418:** Omit matchesCurrentActions when simulation has no input hash ([372a0a1](https://github.com/aragon/app-backend/commit/372a0a1ad32cc69c080d1c5d826fd1caa29bbfb3))
* **APP-1421:** count tenderly refusals that fail before the shared run ([0e94c25](https://github.com/aragon/app-backend/commit/0e94c2561d9f838a0449a1b2dd0735f901ea3f86))
* **APP-1421:** only the latest budget read sets the tenderly gauges ([6827a91](https://github.com/aragon/app-backend/commit/6827a911b4a51fb18d9a7a9bc8d2f0a71bc646d9))
* keep the VE lock delegate when undelegate and delegate come in the same tx ([1fe548d](https://github.com/aragon/app-backend/commit/1fe548d69ece1e6558d52e866557db28558a7f82))
## [0.42.0](https://github.com/aragon/app-backend/compare/v0.41.1...v0.42.0) (2026-11-04)

### Features

* **APP-1165:** make a Safe holding execute permission a process of the DAO ([dbc2ddf](https://github.com/aragon/app-backend/commit/dbc2ddf0b23c27cb1fefb88844242248a9ea681d))
* **APP-1165:** record executed Safe transactions from the history read ([14226da](https://github.com/aragon/app-backend/commit/14226dac63134cac48a8c233e73af448f4ae5ddd))
* **APP-1165:** register a Safe holding execute permission as a process ([9d4b000](https://github.com/aragon/app-backend/commit/9d4b000ae5453d08cde27647ff3fe0e9f71b199d))
* **APP-1165:** settle Safe transactions from the Safe's own execution events ([4bc8c6d](https://github.com/aragon/app-backend/commit/4bc8c6d23f1e49a547f0ec4ab86dd6e5b37a6c63))
* **APP-1165:** show Safe process members and let its owners create proposals ([58fb58a](https://github.com/aragon/app-backend/commit/58fb58a0aff42d218dfc8c7c11506eb646a98faa))
* **APP-1165:** store Safe transactions and what they touch ([7ad1265](https://github.com/aragon/app-backend/commit/7ad12658222ad6f329e9674ef21ab463c2c3b259))
* **member:** index Safe body owners as DAO members ([b052835](https://github.com/aragon/app-backend/commit/b0528357d91aa1c9ed022db664a336dbe6f3dce3))
* **workspace:** add workspace query api for assets, transactions, proposals and members ([f59dbb9](https://github.com/aragon/app-backend/commit/f59dbb9baf018a28d9e0c63bab3b361c18cd69f8))
* **workspace:** implement workspace governance query API and related functionality ([8e001d1](https://github.com/aragon/app-backend/commit/8e001d12f449b74a585f4e961eff97c22713b5ab))
* **workspace:** list a Safe process in governances and its owners in members ([995921d](https://github.com/aragon/app-backend/commit/995921d0e5b6a7fe623b92fac7a4d64b4cc3739d))

### Bug Fixes

* **APP-1165:** keep a Safe execution direct so the DAO still refreshes ([0863b10](https://github.com/aragon/app-backend/commit/0863b1059b367f35e89b4742b30dc7753e1aa788))
* **APP-1165:** keep the can-create id unchanged when there is no DAO ([1b8d548](https://github.com/aragon/app-backend/commit/1b8d5484295ac5e5b890159abcf600d6d17ecdfa))
* **APP-1165:** register the Safe from the normal grant path ([ace5fbc](https://github.com/aragon/app-backend/commit/ace5fbca99cacea358ba934eef7d79293323e92f))
* **APP-1401:** scope linked accounts, gauge plugin and unique voters to the dao network ([ae045f4](https://github.com/aragon/app-backend/commit/ae045f4d2e5ba38ba3252c01e9b4a5981822b53b))
* **APP-1406:** preserve reward distribution error keys ([3cb89e8](https://github.com/aragon/app-backend/commit/3cb89e80ca93e8454734784f31fa08bf77e8287a))
* **APP-1407:** transfers always fetches only transfer events through batch ([fad34f9](https://github.com/aragon/app-backend/commit/fad34f9f0e5e043bb8ab2eb98ccc24bef8259394))
* **safe:** preserve owner events and batch membership lookups ([2baa423](https://github.com/aragon/app-backend/commit/2baa4231e8a42efa2e8e03ba09762a71871c821a))
* **safe:** retract only answered Safe bodies ([0fe3052](https://github.com/aragon/app-backend/commit/0fe3052b604407f40fe861050465d7cc99510599))
* **safe:** retry unread body reconciliation without advancing cursor ([1862c1b](https://github.com/aragon/app-backend/commit/1862c1b5d8d0ce18a27a73e3abe68457a0289382))
* **upload:** return 400 for a bad upload field or file type ([23f4df5](https://github.com/aragon/app-backend/commit/23f4df58aa314ad91e594eba186e4292d22c5402))
* **upload:** return 400 for a json file that does not parse ([7bc1d27](https://github.com/aragon/app-backend/commit/7bc1d277dd1c4dd745a882e350ec89aad1f6a059))
* **workspace:** build the transaction index the workspace feed sorts on ([f1455a1](https://github.com/aragon/app-backend/commit/f1455a147c29fcf161d692bf04e9e2e2774597c4))
* **workspace:** keep one bad Safe from failing the workspace reads and cache Safe misses ([cad0ee0](https://github.com/aragon/app-backend/commit/cad0ee0b1897f3ffdc7c2a3c3fa5893b6539fabc))

### Performance Improvements

* **APP-1165:** seed Safe owners only for the DAOs that have a Safe ([93cae32](https://github.com/aragon/app-backend/commit/93cae32e3bfce4cfd3d334790634c63e79fe0b69))
## [0.41.1](https://github.com/aragon/app-backend/compare/v0.41.0...v0.41.1) (2026-10-27)

### Bug Fixes

* **APP-1395:** mark the simulation failed when tenderly says the tx reverted ([244f553](https://github.com/aragon/app-backend/commit/244f553fd3d6d0e98515e0d76bd2a549fee398da))
## [0.41.0](https://github.com/aragon/app-backend/compare/v0.40.1...v0.41.0) (2026-10-26)

### Features

* address review comments ([df71cf4](https://github.com/aragon/app-backend/commit/df71cf4e5562a21d76a7006502650507282252e6))
* **APP-1332:** one Safe process row per DAO and one owner row per Safe, case-insensitive ([b69eeac](https://github.com/aragon/app-backend/commit/b69eeac1c086716850cf5466cce756e5ea13e1a6))
* **APP-1332:** one Safe row per DAO and Safe, roles reconciled from permission history ([5d57ad3](https://github.com/aragon/app-backend/commit/5d57ad35f3978961c2935050d83d3a2e148f3268))
* **APP-1332:** the Safe register tool repairs missing owners and fails loud on a bad run ([98ea60a](https://github.com/aragon/app-backend/commit/98ea60ae6a1aec4f046b469a1479599b5a166bfc))
* **APP-1358:** track admin-registered Safes with their transfers and assets ([fd17abd](https://github.com/aragon/app-backend/commit/fd17abd9b839ee37d0d8491e1c17eefcdb2e41a8))
* **APP-1374:** add bnb, bnb testnet, hoodi, polygon amoy and base sepolia networks ([#1645](https://github.com/aragon/app-backend/issues/1645)) ([3c0cfeb](https://github.com/aragon/app-backend/commit/3c0cfebff970203c9232da875405d84a5482627d))

### Bug Fixes

* **APP-1332:** a granted Safe judges its own row, not the whole DAO reconcile ([14cf572](https://github.com/aragon/app-backend/commit/14cf57230e95a6fa5036c10b3dafe46bf62e88eb))
* **APP-1332:** a Safe revoke only counts when the DAO itself emitted it ([59cd056](https://github.com/aragon/app-backend/commit/59cd05690fca24e60fda335ea84ab626bee2d50f))
* **APP-1332:** an RPC failure in the condition check throws instead of saving an unknown condition ([1417a27](https://github.com/aragon/app-backend/commit/1417a2706dd034c4fade529a0e444e742e2074c8))
* **APP-1332:** cap Safe proposal report lookups per page, update the Safe docs and error comment ([e0aae61](https://github.com/aragon/app-backend/commit/e0aae61572457be8ba199bb711ecb3e5575b7dc5))
* **APP-1332:** correct Safe owner seed test stubs ([2ed1c1d](https://github.com/aragon/app-backend/commit/2ed1c1d0cb241bbdf8e43bd80e83a7ac7ece4894))
* **APP-1332:** hide authorization in logs, stop the last retry sleep, let skipRetry win ([96a25cf](https://github.com/aragon/app-backend/commit/96a25cf97611ef835991bea33ef9d3dbeae825d1))
* **APP-1332:** hide authorization split across lines, proxy-authorization and header arrays in logs ([5c2469d](https://github.com/aragon/app-backend/commit/5c2469deb22219b7a23c9ae85de7723fb74bbd2f))
* **APP-1332:** hide the whole authorization value in logs and make retry warnings status-neutral ([2208934](https://github.com/aragon/app-backend/commit/2208934b36946b5c5998085f86fc6065a27fcdb4))
* **APP-1332:** look up Safe owners before the member transaction, skip only the bad proposal report ([7443def](https://github.com/aragon/app-backend/commit/7443def72e9632103fa094e29b39d6db5afc5dda))
* **APP-1332:** newer Execute events win, stale Safe backfills retry, one grant path, model statics ([ee2f32e](https://github.com/aragon/app-backend/commit/ee2f32eeca53a3d945801469b29c16a45c6f8ade))
* **APP-1332:** old proposals keep their plugin type, crawl jobs carry the condition ([49f6fad](https://github.com/aragon/app-backend/commit/49f6fad66462ff4677edc3276bc803a3f41f7dec))
* **APP-1332:** repair tool counts a Safe whose install did not finish as failed ([149dc32](https://github.com/aragon/app-backend/commit/149dc328648ad265504043e407bc87cf6cb26c2b))
* **APP-1332:** repair tool reads plugins once and reconciles only Safe DAOs ([ccc3679](https://github.com/aragon/app-backend/commit/ccc36798dcec54bcaf319a4afdf4c8472e4560cd))
* **APP-1332:** repair tool requeues crawls, fails on install errors, member route takes daoAddress ([8f485d7](https://github.com/aragon/app-backend/commit/8f485d705b3f37ff4a1423785909cf3e217bfb3f))
* **APP-1332:** repair tool skips non-Safe grantees and logs progress ([c91d3a5](https://github.com/aragon/app-backend/commit/c91d3a5da30f03b6d8c61c117c8bdaa0b463b9dc))
* **APP-1332:** Safe install needs its slug, and the repair tool counts an unfinished Safe as failed ([c13f231](https://github.com/aragon/app-backend/commit/c13f231997cde3133333e4eeef3dcc7aa65edfbf))
* **APP-1332:** Safe install returns false on failure, and the repair tool counts it as failed ([79712f9](https://github.com/aragon/app-backend/commit/79712f953717ce32e6ed6aaad53425ffd1f150c8))
* **APP-1332:** Safe install returns false on failure, and the repair tool counts it as failed ([fcf3d33](https://github.com/aragon/app-backend/commit/fcf3d33ddcba493502373f2a9f07a1952b170797))
* **APP-1332:** the member routes decide a Safe first and take an exact DAO scope ([611c301](https://github.com/aragon/app-backend/commit/611c3013251de8409bd67c20516b4d46c377a14a))
* **APP-1332:** the proposal, plugin and member DAO lookups are scoped by network and DAO ([4a82ab1](https://github.com/aragon/app-backend/commit/4a82ab13cc0f4f6cab5a8a5f16a593ae26e6147d))
* **APP-1332:** the Safe condition follows the latest grant, can-create reads indexed selectors ([2d65348](https://github.com/aragon/app-backend/commit/2d65348afc24ebd16fdaf42b38ed65e9ad7be38f))
* **APP-1345:** use Etherscan V2 for Robinhood contract lookups and drop Blockscout PRO ([6006241](https://github.com/aragon/app-backend/commit/60062414a1a171545592570b13982d84a2d82db9))
* **APP-1346:** hide configured secrets in console, Logz.io and Sentry logs ([7682414](https://github.com/aragon/app-backend/commit/7682414c03b0725850b586be75fa10b165a33d52))
* **APP-1346:** Sentry redacts a normalized copy of each event, never the caller's objects ([fe33bae](https://github.com/aragon/app-backend/commit/fe33baef864bd6fbd7af09b2da47faeba366d3a9))
* **APP-1358:** build the SafeAccount index and fail registration when the track job is not queued ([06698ac](https://github.com/aragon/app-backend/commit/06698ace3dccf1f65d6d1dacb31ba32a5f552f6a))
* **APP-1358:** clear the cached Safe info when an execution lands ([34d8512](https://github.com/aragon/app-backend/commit/34d851260213e132863b2b784f50d3e46b3b42a9))
* **APP-1358:** skip EIP-7708 ETH transfer logs in the ERC20 handlers and add a cleanup tool ([d181951](https://github.com/aragon/app-backend/commit/d181951dbaa7eb705a9948ff08984ba2941342ac))
* **APP-1368:** read RPC from the new dRPC domain ([f9ea0da](https://github.com/aragon/app-backend/commit/f9ea0da8efd39f5ac9170e85fa8d14dfb67007ea))
* **APP-1369:** refuse a search with a null byte or sent twice ([4daf548](https://github.com/aragon/app-backend/commit/4daf54824cfe2dc1777ca277cfe55ad8e0a2b385))
* **APP-1384:** add the network to queue job ids so jobs on other chains are not dropped ([#1648](https://github.com/aragon/app-backend/issues/1648)) ([ab5ebc5](https://github.com/aragon/app-backend/commit/ab5ebc5fd17336ae3ffd48fc8d1c152448c83ef9))
* drop unknown networks from the networks filter instead of rejecting the request ([#1647](https://github.com/aragon/app-backend/issues/1647)) ([cf3c9a0](https://github.com/aragon/app-backend/commit/cf3c9a0a5be2aaa1a622abd2bd234d6540c5d8f4))
* inherit upgraded plugin's condition address ([8015e81](https://github.com/aragon/app-backend/commit/8015e81954b8933b0803d7a82ef8b18245ade7a4))
* skip decoding in the decode route when the data is shorter than a selector ([55f19a4](https://github.com/aragon/app-backend/commit/55f19a40c1da80cb45c6dc07494c70a0cb96c9a3))
* treat the more than 50000 and 10000 logs errors as batch size errors in the log crawler ([e6f606f](https://github.com/aragon/app-backend/commit/e6f606fe3c3c3d139cd13209ed9ee582a348cd4c))
## [0.40.1](https://github.com/aragon/app-backend/compare/v0.40.0...v0.40.1) (2026-10-07)

### Bug Fixes

* **members:** count delegators from the index only ([5062eb6](https://github.com/aragon/app-backend/commit/5062eb637ea853b71516084ece0a0782c494d44a))
* **transactions:** check spam once per token before paging ([ccc66dd](https://github.com/aragon/app-backend/commit/ccc66ddf89a164401afe49d888faa601daeb287f))
## [0.40.0](https://github.com/aragon/app-backend/compare/v0.39.0...v0.40.0) (2026-10-05)

### Features

* **APP-1165:** a Safe holding execute on a DAO gets a plugin row and its owners as members ([6fa901a](https://github.com/aragon/app-backend/commit/6fa901a7412ddc22e9abd792ab73675616a32a73))
* **APP-1165:** a Safe process keeps its own slug per DAO and never merges into a stage body ([3c131bc](https://github.com/aragon/app-backend/commit/3c131bc33f8dc3355fe67b57bae9b022e4b761dd))
* **APP-1165:** can-create lets a Safe owner in when the Safe still holds execute on the DAO ([69988d7](https://github.com/aragon/app-backend/commit/69988d7b90e46477f115562e54e43070a1944108))
* **APP-1165:** registerSafeProcesses tool registers Safes that held execute before this shipped ([057f717](https://github.com/aragon/app-backend/commit/057f71751e73aceb3629c0eacd0446200a0423c3))
* **APP-1165:** Safe executions settle stored rows, aragon-dao consumes sync and decode jobs ([0d36927](https://github.com/aragon/app-backend/commit/0d36927911dffbe5f5aad9bd6605e788866c4501))
* **APP-1165:** SafeTransaction store recorded from the pages the reads fetch, one sync job ([bdcb848](https://github.com/aragon/app-backend/commit/bdcb848df2694ce91511af78ca5610379af08c70))
* **APP-1165:** stored transactions and actions routes for a tracked Safe ([dcbba16](https://github.com/aragon/app-backend/commit/dcbba1630846db5e9d480fcb83e8b63858036c01))
* **APP-1165:** the Safe sync owns every stored write, SafeAccount stamps drive stale and partial ([ee91d55](https://github.com/aragon/app-backend/commit/ee91d55b13dd960783e5465cc6e0c1effc218622))
* **member:** index Safe body owners as DAO members ([#1578](https://github.com/aragon/app-backend/issues/1578)) ([2fcfcff](https://github.com/aragon/app-backend/commit/2fcfcff0841077c35983d4335f89db009603c1d3))
* **safe:** correlate queued Safe transactions to their Aragon proposal ([#1574](https://github.com/aragon/app-backend/issues/1574)) ([77fd225](https://github.com/aragon/app-backend/commit/77fd2253db9192734ac11c661d53e9f7c7d0e598))

### Bug Fixes

* **APP-1165:** a full-depth sync reads history page 0 from upstream ([b75f080](https://github.com/aragon/app-backend/commit/b75f080e5079a1929fd3ac1ba59841489a024a34))
* **APP-1165:** a late old allow stays disallowed, a disallow clears every earlier allow ([71683e1](https://github.com/aragon/app-backend/commit/71683e10df2dc57752eaaa7be82bbfaa56db7021))
* **APP-1165:** a replayed disallow writes no second record ([0a87053](https://github.com/aragon/app-backend/commit/0a87053b4e93b726f011b7d7158277e0ca283713))
* **APP-1165:** a Safe process survives SPP uninstall, needs owners, and stays out of plugin resync ([b05b165](https://github.com/aragon/app-backend/commit/b05b1652e081cdbaa0e641855b01f235a275db28))
* **APP-1165:** checksum MultiSend targets, settle removed rows, re-read history on removal ([06b47ea](https://github.com/aragon/app-backend/commit/06b47eaf9389a3267fa85a890812ffc827e7e960))
* **APP-1165:** keep Safe selector crawl per DAO and condition, validate TARGET_NETWORK ([7e1bb02](https://github.com/aragon/app-backend/commit/7e1bb02ac6b27b6cc15b7e780131047d2451a8bd))
* **APP-1165:** key selector permissions by DAO and plugin, one record per process on a condition ([81c3e7a](https://github.com/aragon/app-backend/commit/81c3e7a5066d492cc162ef17d6db7bbfc2deab40))
* **APP-1165:** set the condition in the Safe backfill only when the grant has one ([cfcb10d](https://github.com/aragon/app-backend/commit/cfcb10d28b27cc53faa6353f0f56f5b6a9ac69ae))
* **APP-1165:** store a disallow with no earlier allow and skip selector crawls for uninstalled rows ([4885c7b](https://github.com/aragon/app-backend/commit/4885c7b9de3f39dd20f2f1f62027ec1d8642c6ec))
* **APP-1165:** the stored transactions meta allows a null fetchedAt before the first pull ([c35114a](https://github.com/aragon/app-backend/commit/c35114a483b44b201a6d82df7025cdac67863a54))
* **APP-1231:** store stateMutability on allowed actions ([2a48f2b](https://github.com/aragon/app-backend/commit/2a48f2b67cab970fdd53fd293fcfb2096b80a999))
* **APP-1237:** count token DAO members with find and a voting power index ([62cb446](https://github.com/aragon/app-backend/commit/62cb4465ede3fcc810f5af808b9eefc76f6706bd))
* **APP-1252:** add migration to fix the proposal condition saved on updated plugins ([a9a762c](https://github.com/aragon/app-backend/commit/a9a762c0acb5e465a274bb86c5b00c86e397006f))
* **APP-1252:** add tool to fix plugins whose last applied update is not the installed row ([5e92f32](https://github.com/aragon/app-backend/commit/5e92f32dabb7deaea15ea8b1d9d7357bfa7735a3))
* **APP-1252:** build the update row from the update that was just applied, not an older one ([9e41337](https://github.com/aragon/app-backend/commit/9e41337a47c7c1d7288469f7600ac0a201065986))
* **APP-1252:** log how many plugins the migration could not fix ([154b58e](https://github.com/aragon/app-backend/commit/154b58ea9f25cd3f63d1d45057640321f649e7f0))
* **APP-1252:** return the last applied setup from installation-data instead of the first install ([df6416a](https://github.com/aragon/app-backend/commit/df6416a4b02101345343b9febc1b9bcbc11c42db))
* **APP-1252:** save the condition an update grants and keep the previous one when it is untouched ([1919944](https://github.com/aragon/app-backend/commit/19199442c34f1e7e70afaf0d975c564159d3b6fc))
* **migration:** seed only DAOs that have a Safe in the safe body members migration ([44322df](https://github.com/aragon/app-backend/commit/44322dfe55bfaaa0736101f39b29c876be9c9d7c))
* **web3:** treat empty BAD_DATA balance errors as unreadable ([ab8aae3](https://github.com/aragon/app-backend/commit/ab8aae302ea5fe11f11eb866307bc8e02b036dcc))
## [0.39.0](https://github.com/aragon/app-backend/compare/v0.38.0...v0.39.0) (2026-09-16)

### Features

* **safe:** serve executed transactions and allocate into nonce gaps ([#1552](https://github.com/aragon/app-backend/issues/1552)) ([1c4cac8](https://github.com/aragon/app-backend/commit/1c4cac87dc0abd20b8fa7964defee31148d84cfc))

### Bug Fixes

* **APP-1154:** hydrate existing document on duplicate key so callers get a model instance ([c714b4b](https://github.com/aragon/app-backend/commit/c714b4bb22626a201138833248e68d0937767d23))
* **APP-1154:** send amount 1 for ERC721 transfers in proposal actions instead of the token id ([6a1633c](https://github.com/aragon/app-backend/commit/6a1633c170ac5e7ffab12779d900cc26cc00c0c2))
* **APP-1160:** count the members of the multisig an action targets ([0af8767](https://github.com/aragon/app-backend/commit/0af876793e6e2f1bacacc74313682c60a0962408))
* **APP-1163:** keep the plugin slug when a plugin is updated ([4887722](https://github.com/aragon/app-backend/commit/4887722041c38f823accaf789561e1d63d2f1e19))
* **plugin:** ensure plugin slug is retained during updates ([129363c](https://github.com/aragon/app-backend/commit/129363c75be05c204cdafec07ae5d17472014216))
* **plugin:** improve plugin slug deletion with transaction support ([a4fcac2](https://github.com/aragon/app-backend/commit/a4fcac27a7f38869090843b0ed48466f4e358e05))
* **rabbitmq:** abandon a stalled reply consumer setup and take the timeout from config ([f95ff36](https://github.com/aragon/app-backend/commit/f95ff36154ac73e9aa8dab4c9cd9899865b56f38))
* **rabbitmq:** stop leaking a setup and a reply queue on every rpc call ([e43ba8e](https://github.com/aragon/app-backend/commit/e43ba8e62a89b38fc7a23e594c0bb779254df3d6))
## [0.38.0](https://github.com/aragon/app-backend/compare/v0.37.1...v0.38.0) (2026-09-09)

### Features

* **APP-1120:** expose telegram service metrics for grafana monitoring ([6895e04](https://github.com/aragon/app-backend/commit/6895e04db5ac9b2b9c6d0b88439d892569ed8f87))
* **APP-1127:** report indexer block gap in the telegram metrics ([4d52eab](https://github.com/aragon/app-backend/commit/4d52eab5bf85f67c88d1fb1d66df05af62636b87))
* **robinhood:** add support for Robinhood mainnet in Blockscout integration ([16620e5](https://github.com/aragon/app-backend/commit/16620e5f83d1cb25b374379fd882b6431c8a017b))
* **safe:** add Safe body read endpoints ([#1538](https://github.com/aragon/app-backend/issues/1538)) ([763ae38](https://github.com/aragon/app-backend/commit/763ae3895b51913cda47caf91a91a7b271de2d79))

### Bug Fixes

* **APP-1120:** bound telegram api probe and probe queues once per snapshot ([af92db3](https://github.com/aragon/app-backend/commit/af92db38d9c0b4fabebbeb5e413bdadfecc8e514))
* **APP-1123:** capture explorer override before narrowing ([bf11bd3](https://github.com/aragon/app-backend/commit/bf11bd3a6608460909ff90984bc57e6e55eafc76))
* **APP-1123:** clarify comment on L1 block number adjustment for TokenVoting snapshots ([288a5f2](https://github.com/aragon/app-backend/commit/288a5f248f31ad3798cdf829e27f6eec25d7532a))
* **APP-1123:** enhance error handling by adding error code to stripped error object ([d964adf](https://github.com/aragon/app-backend/commit/d964adffb3c8d63ff9eb0b04d7cedb45efdf8fbc))
* **APP-1123:** enhance error handling for explorer API requests and redact sensitive information ([0f4079d](https://github.com/aragon/app-backend/commit/0f4079d53f270b570131ee18d3267c680193a0f6))
* **APP-1123:** improve error handling for L1 block number retrieval in web3 functions ([363224f](https://github.com/aragon/app-backend/commit/363224f74e711b67b7ad49856b4ce5e9e3457eaf))
* **APP-1123:** strip request config from explorer error logs ([7b5b60a](https://github.com/aragon/app-backend/commit/7b5b60a6f41c5a66b2942f9a9e5d6114dd31efb3))
* **APP-1123:** use l1 block number for robinhood historical lookups ([f6a3577](https://github.com/aragon/app-backend/commit/f6a357775c17abf237d3b0333a55c393be3bc423))
* **APP-1125:** handle empty and falsy gateway results and reuse campaign id for refetch ([e3aaeeb](https://github.com/aragon/app-backend/commit/e3aaeeb129ae114b502abf1221b998b4d929db81))
* **APP-1125:** resolve refetch targets by document id and harden ipfs metadata fetching ([510b901](https://github.com/aragon/app-backend/commit/510b901a533d50c5d077722b438b8fd6d8417465))
* **APP-1127:** keep the block gap reply timeout under the prometheus scrape timeout ([5256c39](https://github.com/aragon/app-backend/commit/5256c391d11dc15e308b899c90a3e8e7f664bc25))
* **APP-1127:** read the indexer block gap from aragon-dao over rabbitmq, no chain connection ([5a6037f](https://github.com/aragon/app-backend/commit/5a6037fed297480452bf9035aa9d3d09153d9725))
* **APP-1127:** tick the telegram tasks every 5s so the outbox and ending soon run on their interval ([bf60682](https://github.com/aragon/app-backend/commit/bf606823a3807047c09debddc87c6f91eab1f279))
* **APP-1132:** cap per dao notifications, skip outbox without subscribers, bound name search ([22e6fd7](https://github.com/aragon/app-backend/commit/22e6fd77ba5bb5bd7ccd4e113b4a1ba6d19fb08c))
* **APP-1132:** drop muted answers from the dao event window ([9a95f4e](https://github.com/aragon/app-backend/commit/9a95f4ec04da58805413768dbb7e2c4c8c8058a0))
* **APP-1132:** keep the subscriber scan out of the tx, claim dao slot after render ([92e5a55](https://github.com/aragon/app-backend/commit/92e5a550a0fff41ed26ed415ef9c6a2ff8b0f521))
* **APP-1132:** retry the subscribed dao load when the first one fails, fix dispatcher slot docstring ([c9493e2](https://github.com/aragon/app-backend/commit/c9493e21cff3105529e2664933bebd1ba0c30e66))
* **telegram:** clear stale queue metrics ([3733c12](https://github.com/aragon/app-backend/commit/3733c12338c92f2a3a93900e19d97bfdeaf7848b))
* **unit-dep:** cap the crossChain dao sync test so crawlers stop after the last install block ([dbbf203](https://github.com/aragon/app-backend/commit/dbbf203914f76c3a56cf7a476a4c87014e266791))
## [0.37.1](https://github.com/aragon/app-backend/compare/v0.37.0...v0.37.1) (2026-08-31)

### Bug Fixes

* **cross-chain:** mark controller plugin supported on settings events and backfill existing ones ([c4cc361](https://github.com/aragon/app-backend/commit/c4cc36138d4d33708405458ff99f6b0db3acbcaa))
## [0.37.0](https://github.com/aragon/app-backend/compare/v0.36.1...v0.37.0) (2026-08-28)

### Features

* **APP-1059:** recognize SPP rule conditions ([#1527](https://github.com/aragon/app-backend/issues/1527)) ([dc76685](https://github.com/aragon/app-backend/commit/dc766858b836875d7f37123cf8864ed51523f351))
* **plugin:** inherit subPlugins and totalStages on spp plugin updates ([a5302f2](https://github.com/aragon/app-backend/commit/a5302f2572c8bff808f1441fbc680d07e52aa1c3))
* **spam:** implement spam detection for unreadable token balances ([2b824ca](https://github.com/aragon/app-backend/commit/2b824ca2401b9c0832d79ef42978b1dc8e2933f4))
* **spam:** refactor homoglyph token test data for improved readability ([190a475](https://github.com/aragon/app-backend/commit/190a47502cf7453bd32902a5e0ed33abbd73a9a2))
* **telegram:** add consent prompts for new users and handle consent callbacks ([22af7bb](https://github.com/aragon/app-backend/commit/22af7bb485548c30c3cc4f1e2860af18fc24eb01))
* **telegram:** add ens parsing, name search, dao detail view and text fallback ([a0b363b](https://github.com/aragon/app-backend/commit/a0b363be7ec2b0189ce487015e33f47762d3b467))
* **telegram:** add proposal ending-soon reminder and cover telegram paths ([cbeee8f](https://github.com/aragon/app-backend/commit/cbeee8f67f0ac15abeae6eb092b6480f967e4845))
* **telegram:** add Telegram notification service and subscription bot ([b6adb0d](https://github.com/aragon/app-backend/commit/b6adb0d471a6fa120b080def8d731baca1598100))
* **telegram:** add tests for reactivating blocked users and handling consent actions ([ffe5293](https://github.com/aragon/app-backend/commit/ffe529335f7f620350d6b63e0e83c68253e36542))
* **telegram:** apply approved ux audit changes ([b09a3f6](https://github.com/aragon/app-backend/commit/b09a3f6f02a2786f19be1e3ddabc2836425f99e1))
* **telegram:** enhance notification handling and user data privacy ([e019d29](https://github.com/aragon/app-backend/commit/e019d29061210d43c621c85527ac9e39358ce566))
* **telegram:** implement publish timeout and deduplication for Telegram notifications ([bdb4325](https://github.com/aragon/app-backend/commit/bdb4325e30538ab1af775d4e2fce86d912371d16))
* **telegram:** key user id hashing with a server-side hmac secret ([a26060f](https://github.com/aragon/app-backend/commit/a26060fbc72e01677a8ffdaaf9ec77592158caca))
* **telegram:** prevent inclusion of proposal descriptions and personal data in notifications ([5181427](https://github.com/aragon/app-backend/commit/51814279194a94d696780ae01525f0b55277b675))
* **telegram:** store consent version and cover the remaining branches ([9e4a7f9](https://github.com/aragon/app-backend/commit/9e4a7f9a883ff67b86d75e4b9701c099d8542a70))

### Bug Fixes

* **APP-1093:** address review comments on unreadable-balance spam marks ([98c505a](https://github.com/aragon/app-backend/commit/98c505ad8d9536e315cf4c12f0d0828660cf8c07))
* **telegram:** align bot copy and flows with the ux audit proposed build ([896b700](https://github.com/aragon/app-backend/commit/896b700f932800985a4bbd4d8004b59abcb795a7))
* **telegram:** default the user hash secret for local and ci runs ([fbb0a2a](https://github.com/aragon/app-backend/commit/fbb0a2ace233f4aaec041996162e4cace53496d5))
* **telegram:** harden subscriptions and notification delivery ([d985bd2](https://github.com/aragon/app-backend/commit/d985bd2cd13796c8f334445004b27f1c6a33c0df))
* **telegram:** skip spp sub proposals and claim ending soon reminder after publish ([3406a92](https://github.com/aragon/app-backend/commit/3406a92cd3b21b6064fa62bba797c2ebf387c9ce))
* **telegram:** strip removed vote event values that break subscription saves ([39ea0f4](https://github.com/aragon/app-backend/commit/39ea0f4d117164ddd624cae968b39f7eb095fc2e))
* **telegram:** use pnpm instead of yarn in aragon-telegram compose command ([b5cc60f](https://github.com/aragon/app-backend/commit/b5cc60fb6216e884768f214a2525576df25a1ebd))
## [0.36.1](https://github.com/aragon/app-backend/compare/v0.36.0...v0.36.1) (2026-08-20)

### Bug Fixes

* **execute-handler:** improve error handling and simplify selector permission creation ([afca718](https://github.com/aragon/app-backend/commit/afca7182bc15862c227ee5a66993bc6e82617660))
* **release:** update release and hotfix branch handling in workflows ([0d4fe69](https://github.com/aragon/app-backend/commit/0d4fe6924bf389e59f6a31158800d530495e6dd6))
* **selector-permission:** enhance deduplication migration to handle duplicate writes ([7130f62](https://github.com/aragon/app-backend/commit/7130f620844266ae2204ef5beacea12bd5c473f7))
* **selector-permission:** keep one row per allowed selector log ([dd33ce8](https://github.com/aragon/app-backend/commit/dd33ce859fd2c4ee346677ba6caa1ce6a63c9d16))
## [0.36.0](https://github.com/aragon/app-backend/compare/v0.35.0...v0.36.0) (2026-08-14)

### Features

* **APP-1028:** group the release summary by Linear tickets and emit GitHub Markdown ([33cf607](https://github.com/aragon/app-backend/commit/33cf60730f23fbe0d4f5e7a32b12c3fdee524e40))
* **APP-1054:** Add cross-chain gas limit simulation endpoint ([#1507](https://github.com/aragon/app-backend/issues/1507)) ([a0b185d](https://github.com/aragon/app-backend/commit/a0b185d7ff09b425bf043b30b8f17382ea3c7610))
* **cross-chain:** index the lane fee token so it resolves to a known token ([9795ae1](https://github.com/aragon/app-backend/commit/9795ae152fb820038862f5e0e99db6fd087b8faf))
* **cross-chain:** serve lane fee token details with the settings ([10fa266](https://github.com/aragon/app-backend/commit/10fa2667d76c8da5d76d71099035c21c400ebfef))

### Bug Fixes

* **APP-1028:** keep squash commits titled like merges in the release summary ([28957bb](https://github.com/aragon/app-backend/commit/28957bb3093df1ee7b143b7b0e8cfa0a2b1a20af)), closes [#1502](https://github.com/aragon/app-backend/issues/1502) [#1502](https://github.com/aragon/app-backend/issues/1502)
* **APP-1080:** index dao permission lookups on the dao and the log position ([#1530](https://github.com/aragon/app-backend/issues/1530)) ([26ea34c](https://github.com/aragon/app-backend/commit/26ea34c218bc6ce456253805a3529a47776ab8f2))
* **ci:** reset changelog from release branch fork point instead of last tag ([aedc8b5](https://github.com/aragon/app-backend/commit/aedc8b516dbb554ae7b195b1f675ea2de32f369b))
* **cross-chain:** join lane fee tokens on the token index instead of $in ([#1529](https://github.com/aragon/app-backend/issues/1529)) ([769223e](https://github.com/aragon/app-backend/commit/769223e3bb281fd9ffd90277260868894440e613))
## [0.35.0](https://github.com/aragon/app-backend/compare/v0.34.0...v0.35.0) (2026-08-10)

### Features

* **cross-chain:** add a backfilling tool and clear unused vars in import ([96b766d](https://github.com/aragon/app-backend/commit/96b766d6b2b2c8fcf7823dd31a61dd664e227a88))
* **cross-chain:** add chainId filtering logic to selector permission checks ([bb5f2a0](https://github.com/aragon/app-backend/commit/bb5f2a08ba360f86d9b7f436599ce964fee55c35))
* **cross-chain:** add CrossChainController anvil integration test with shared OSx bootstrap ([c0b72bf](https://github.com/aragon/app-backend/commit/c0b72bff2e3adec6df795c279f39611478cae184))
* **cross-chain:** apply fixes after reviewed ([895e73b](https://github.com/aragon/app-backend/commit/895e73b1b1d15ea7238217bcea21bf01d7d5a7f7))
* **cross-chain:** enhance CrossChainHandler and related types for improved configuration handling ([35d907a](https://github.com/aragon/app-backend/commit/35d907af1405dd73c0053c3a9650f96ad4b44af2))
* **cross-chain:** implement CrossChainController and related functionality ([006ab2e](https://github.com/aragon/app-backend/commit/006ab2e2ff17668f945ba317740336937fd8d5d3))
* **cross-chain:** implement feeToken handling in crossChainHandler and related tests ([5abf52d](https://github.com/aragon/app-backend/commit/5abf52daf219b5f3dbe049c68bab7d34fa36b9c3))
* **dao:** enhance lookups with dynamic localField joins for pluginAddress and addresses ([46ad77f](https://github.com/aragon/app-backend/commit/46ad77f4209a532a9163a3242eb248de8ab83a40))
* implement V3 endpoint for lightweight actions decoding without DAO context ([68af915](https://github.com/aragon/app-backend/commit/68af91578d5d0632958af59effebe8e233e59b78))
* remove peaq and corn network data from codebase ([7c72214](https://github.com/aragon/app-backend/commit/7c72214ca067a8b4a1e6e1117bda81f341fd63bd))

### Bug Fixes

* add missing files ([d9dfca2](https://github.com/aragon/app-backend/commit/d9dfca213aafc67ac0a4fa35ce449b577cbfa15a))
* **config:** update monad configuration parameters for improved performance ([22745c2](https://github.com/aragon/app-backend/commit/22745c2b97b8db5c2079118600d06a2b491e0e31))
* **cross-chain:** correct executor comparison logic in crossChainHandler ([980680e](https://github.com/aragon/app-backend/commit/980680eb9b8ef02d5dc9fa886fd046bcfae34162))
* **cross-chain:** simplify executorIsDao check and use zero-address utility in handler ([9a3d89f](https://github.com/aragon/app-backend/commit/9a3d89fa8d75aa757906fa5a69bed28497ac7ec1))
* **cross-chain:** validate TARGET_NETWORK before scoping backfill queries ([083867f](https://github.com/aragon/app-backend/commit/083867fcf329815780897884bd202939359b1488))
* **dao:** normalize scalar lookup inputs for $in and use plain match for constant predicates ([444612a](https://github.com/aragon/app-backend/commit/444612aee2e4111cd2e456a17966aea3d7281dac))
* **deps:** bump js-yaml overrides to patched 3.15.1 and 4.3.1 ([1532f2c](https://github.com/aragon/app-backend/commit/1532f2c78aedb4f205c86fa4ef66f39c3e7f16cc))
* **deps:** patch vulnerable transitive dependencies via pnpm overrides ([8ccc7cc](https://github.com/aragon/app-backend/commit/8ccc7cc9ee067ea7862d02cd303998e04fa56ffd))
* **migration:** backfill missing token documents for gauge plugins ([32f3329](https://github.com/aragon/app-backend/commit/32f33297185f2e6c8f5237cd90af43affb16ce1b))
* remove unused discord webhook from api-monitor workflow ([962b62b](https://github.com/aragon/app-backend/commit/962b62baf408a408281159820735e9c6d7a918e7))

### Performance Improvements

* **vote:** make parent proposal lookup indexable via sentinel let values ([ff14f72](https://github.com/aragon/app-backend/commit/ff14f72a6fb88c66547df86e35d010b047d314c5))
## [0.34.0](https://github.com/aragon/app-backend/compare/v0.33.0...v0.34.0) (2026-08-07)

### Features

* enrich permission entities ([#1490](https://github.com/aragon/app-backend/issues/1490)) ([f2d7af8](https://github.com/aragon/app-backend/commit/f2d7af8ea57ad582ae73f59716e8ec111a5a26cc))
* expose SPP Safe metadata on permission entity refs ([#1491](https://github.com/aragon/app-backend/issues/1491)) ([8736add](https://github.com/aragon/app-backend/commit/8736addadae4cbf521c6d5434e483c8348227c56))
* **plugin:** add isObjection flag to support objection plugins and enhance settings synchronization ([d6360c6](https://github.com/aragon/app-backend/commit/d6360c6555050341c59047abb9fac5bfff6d4f0b))
* **plugin:** update getVotingSettings to accept block number and adjust related settings handling ([eb2f1ad](https://github.com/aragon/app-backend/commit/eb2f1add99f154d65469666040441048ae7eeeb8))
* **proxy:** enhance proxy implementation detection for multiple proxy types ([baa640b](https://github.com/aragon/app-backend/commit/baa640b459ee97ae8c659b9f3d197442dd05fc6f))
* **proxy:** improve proxy implementation detection logic and update test cases ([168b295](https://github.com/aragon/app-backend/commit/168b295511ae1d3f9615c62ba18eb4ed04a77db9))
* **votes:** handle OverrideVoteCast to update delegate votes on override ([d62ad17](https://github.com/aragon/app-backend/commit/d62ad17d867ebb769ba3b31ce8af387b24c4a94f))
* **votes:** update delegatee vote handling for overrides and add metadata ([e1e6422](https://github.com/aragon/app-backend/commit/e1e642247a5b398abce91b9f1386feaec678d464))

### Bug Fixes

* **api:** reject empty segments in pagination field path validation ([5896867](https://github.com/aragon/app-backend/commit/58968672e4446d3fdec7a190eccab6469f35d3b0))
* **api:** reject non-field sort values in pagination validation ([2b0ef84](https://github.com/aragon/app-backend/commit/2b0ef84942ac67c63982aec1b1d199ffa2632b9f))
* **governance:** order same-block DelegateVotesChanged events by log index ([475f36e](https://github.com/aragon/app-backend/commit/475f36e1c35f3fb66306b4e95076a0b976651542))
* land APP-1019 objection tally content stranded by stacked merge ([#1489](https://github.com/aragon/app-backend/issues/1489)) ([c4d0ce3](https://github.com/aragon/app-backend/commit/c4d0ce3f566269bf2e5d9053a7fbf2e075d923ba))
* **logTokenVoting:** ensure highest log index for duplicate logs in the same block ([63955b9](https://github.com/aragon/app-backend/commit/63955b9f862abdcc0e574c22a204fde271e64a0b))
* **plugin:** address objection review notes and add detection backfill tool ([86b10c1](https://github.com/aragon/app-backend/commit/86b10c161e8b09b18ce48eff1f165fe15ec210bc))
* **plugin:** handle objection settings safely ([84c7cda](https://github.com/aragon/app-backend/commit/84c7cda54b99c1a4f4f4144f6856917e0d124ae6))
* **replay:** attach tick context so replayed events can resolve block timestamps ([3c5a7ad](https://github.com/aragon/app-backend/commit/3c5a7ad5c9dbeb82b3f2fa3dbc6bbf5a97c61cf5))
## [0.33.0](https://github.com/aragon/app-backend/compare/v0.32.0...v0.33.0) (2026-07-27)

### Features

* add externalProposers to ssp settings ([3e08fcd](https://github.com/aragon/app-backend/commit/3e08fcd4f5c8f4736b8b643513e55a17313469f1))
* **APP-991:** add support for counting transaction rows and distinct token groups ([76c3aa0](https://github.com/aragon/app-backend/commit/76c3aa09f55405cfe5eca3b289b5b08dacea9af5))
* **caching:** implement incremental caches for DAO addresses and token eligibility ([ad19c9b](https://github.com/aragon/app-backend/commit/ad19c9bbbe6cbebbed87cadda2d5ebb266ced236))
* **migrations:** purge zksync-sepolia data and drop redundant rate guard ([630bfef](https://github.com/aragon/app-backend/commit/630bfef40df009a7bce20a49113521b8b8a1b06b))
* **netspec:** rewrite contract NatSpec parsing with attribution-safe resolution ([97b0812](https://github.com/aragon/app-backend/commit/97b08129e6f573d8f66d9ed0cab386c0a81d1a41))

### Bug Fixes

* **caching:** store canonical eligibility values in token cache delta refresh ([e34b403](https://github.com/aragon/app-backend/commit/e34b4032b61643588dee66c3b9e3e05d6bf77bc8))
* flaky test ([86c888d](https://github.com/aragon/app-backend/commit/86c888d92acdfff9588c5fed11e22f3ed6e6beba))
* migrate only new field + fix formatting ([194e69e](https://github.com/aragon/app-backend/commit/194e69e5d85ae50a673a23a66d12944782ca6276))
* **netspec:** guard name-keyed lookups against Object.prototype collisions ([e8568ea](https://github.com/aragon/app-backend/commit/e8568ea3e7d9feaba89c7c8affb026978ed9e28a))
* **netspec:** guard name-keyed lookups against Object.prototype collisions ([f43f066](https://github.com/aragon/app-backend/commit/f43f066f7519c3575af83be4fefea60824dd30eb))
* **netspec:** key [@custom](https://github.com/custom):<name> sub-tags by full name ([36bfc59](https://github.com/aragon/app-backend/commit/36bfc594d35256976eae2167e5985905d4ae8cb9))
* **netspec:** replace backtracking function-array regex with a linear scan ([e8095b2](https://github.com/aragon/app-backend/commit/e8095b2de685d9919dc8b0973a1523f2b4587bac))
* **proposalMetrics:** handle missing minApprovals gracefully in metrics logging ([62c94f3](https://github.com/aragon/app-backend/commit/62c94f35d672f8341a5b11e14b0c034a468f3005))
* **tokenEligibilityCache:** commit cursor only after eligibility refresh completes ([f3a5ce7](https://github.com/aragon/app-backend/commit/f3a5ce707945091b944c4504d6a9a9d894f90c3e))
* **tokenEligibilityCache:** format-fix ([fd2ea1c](https://github.com/aragon/app-backend/commit/fd2ea1cc43a897054c596cdf387579e1923d4ece))
## [0.32.0](https://github.com/aragon/app-backend/compare/v0.31.0...v0.32.0) (2026-07-20)

### Features

* attach proposalCreationConditionAddress to Safe bodies inside SPP ([a54051d](https://github.com/aragon/app-backend/commit/a54051d6eae93247907c65d8f19a806ad1ae2943))
* **campaign:** add getCampaignClaimers method and related tests for pagination and validation ([5ea8be9](https://github.com/aragon/app-backend/commit/5ea8be9b7931ee1baef5a9f37f590e28893461c0))
## [0.31.0](https://github.com/aragon/app-backend/compare/v0.30.0...v0.31.0) (2026-07-13)

### Features

* **tests:** optimize unit tests with CI sharding and improve determinism ([49ad21a](https://github.com/aragon/app-backend/commit/49ad21a3fd012482a0b16badc3bf9d067a3e70ae))

### Bug Fixes

* **test:** remove invalid TooBusyMonitor prototype stub in runner spec ([b2467ec](https://github.com/aragon/app-backend/commit/b2467ec2ee1e6afc642e12750d2d6f3f927db160))
* **tests:** improve determinism in unit test file selection for CI sharding ([dfccc0e](https://github.com/aragon/app-backend/commit/dfccc0e6f5fc547cfcb421842955ff5fd8b073e3))
* **tests:** improvements ([c061042](https://github.com/aragon/app-backend/commit/c06104286846effa832c22e5ce28077d2f0f54ff))
* **tests:** throttle etherscan per shard and widen crawler pages in unit-dep CI ([d30d9a9](https://github.com/aragon/app-backend/commit/d30d9a951463ca5a195e7566fd9c2559fa336b74))
## [0.30.0](https://github.com/aragon/app-backend/compare/v0.29.0...v0.30.0) (2026-07-07)

### Features

* **asset:** add syncNative method for native balance synchronization and metrics update ([a3d4b9c](https://github.com/aragon/app-backend/commit/a3d4b9c31154250b425c65519df983c8a810e133))
* **asset:** implement syncToken method for asset balance reconciliation ([85024fe](https://github.com/aragon/app-backend/commit/85024fe837080c36a5acbc3ef169e5eddab7ec1e))
* **asset:** refactor dao asset reconciliation ([25a8907](https://github.com/aragon/app-backend/commit/25a8907ff9ae16639839122690a2b9ad856c1e64))
* **permissions:** add condition details for multisig plugin and enhance voting settings ([e341e47](https://github.com/aragon/app-backend/commit/e341e479ed910157c5ccfb97f3785f90f2971641))
* **permissions:** add empty selector condition and minApprovals to membership resolution ([260ec12](https://github.com/aragon/app-backend/commit/260ec1207b8a22a81fb28d830c0394a5b3898a03))
* **permissions:** add unique keys validation and include additional fields in permission data ([22eaca0](https://github.com/aragon/app-backend/commit/22eaca0dee46a6df6c8c4789a925966655b2fb97))
* **permissions:** enrich findWithPagination with condition details for plugins ([5552620](https://github.com/aragon/app-backend/commit/5552620393b4f9892a9f6b9c46b2696aacabb0fd))
## [0.29.0](https://github.com/aragon/app-backend/compare/v0.28.0...v0.29.0) (2026-06-25)

### Features

* **event-replay:** add event replay functionality with validation and queue integration ([2325bba](https://github.com/aragon/app-backend/commit/2325bba630b440fae7a4048947ef2aac4e320e88))
* **event-replay:** implement event replay helper for transaction log handling ([01e6749](https://github.com/aragon/app-backend/commit/01e6749c3a378050a97db44da90b8fcce95c5b37))
* **execution:** add DAO execution transactions to the transactions API ([29c0741](https://github.com/aragon/app-backend/commit/29c074140c6914d6e77da5f8c099ffedd9584c03))
* **execution:** add execution logService creation and validation tests ([83f4104](https://github.com/aragon/app-backend/commit/83f41041479610b39a1d96760cfea97df68a56e1))
* **execution:** add EXECUTION_DECODE_DELAY_MS configuration and update usage in DaoExecutionHandler ([f17bc18](https://github.com/aragon/app-backend/commit/f17bc18b348bd1f28dae12ddbfc9544cb61d07f6))
* **execution:** add verbose logging for execution transaction decoding ([c21035e](https://github.com/aragon/app-backend/commit/c21035edfa1a7589b1170afe0ba5f91044a6ff77))
* **execution:** enhance execution actions retrieval with network parameter ([9db55a9](https://github.com/aragon/app-backend/commit/9db55a97d6a0d6295251450cbfae5cefbf121872))
* **execution:** implement direct execution DAO refresh for non-proposal transactions ([0fab89e](https://github.com/aragon/app-backend/commit/0fab89e4339997a9ce8aeefdfcc025c0d50e24a5))
* **proposal:** enhance address matching with lowercase and dropping x-expires in rabbitmq ([8ea4018](https://github.com/aragon/app-backend/commit/8ea4018b07d9e06d9372c7c2f4f777bac271a1a7))
* **proposal:** implement out-of-order event handling for proposals ([c221142](https://github.com/aragon/app-backend/commit/c221142fb170ae7c5b56f536981e79b7e4bfebe9))
* **rabbitmq:** remove x-expires property from message options ([2a2d792](https://github.com/aragon/app-backend/commit/2a2d792d2033274d51afd378617dfaf8c807fca2))
* **transaction:** implement self-healing for orphaned execution transactions ([01a6ffd](https://github.com/aragon/app-backend/commit/01a6ffd26f7526703dc695d5c80f8edb4382e7e0))

### Bug Fixes

* **ci:** remove gating for DEV auto-deploy ([eef8b01](https://github.com/aragon/app-backend/commit/eef8b012fc52db49e76021b3585e19c86bd655d2))
* **db:** enable historical events for executed transactions and clean up logging ([5664d05](https://github.com/aragon/app-backend/commit/5664d05fc865fdd4c49f2ae5ba8163ff2cf29e39))
* **db:** remove unnecessary blank line in decodeExecutionTransaction method ([5935515](https://github.com/aragon/app-backend/commit/593551512ee306d50408b9c8d114ae2d870aa37f))
* **execution:** pass plugin context to fallback decode and de-order stub options ([5a9a765](https://github.com/aragon/app-backend/commit/5a9a7659c49979660a42804c426338e6e9679e4f))
* **execution:** verify actor is a known plugin before linking and raise coverage ([ef41801](https://github.com/aragon/app-backend/commit/ef41801f37a8ec905a9163818401d8361309dff6))
* **lint:** satisfy biome 2.5.0 useOptionalChain rule and bump config schema ([6b9ed8d](https://github.com/aragon/app-backend/commit/6b9ed8d5332ac06bd299bff6ee1660af80782db1))
## [0.28.0](https://github.com/aragon/app-backend/compare/v0.27.1...v0.28.0) (2026-06-17)

### Features

* **networks:** add support for monadMainnet in various configurations ([5e3abe5](https://github.com/aragon/app-backend/commit/5e3abe580418bff71ac5e6e7b7ec743dd92ca8b4))
* **proposal:** implement out-of-order event handling for proposals ([d633df3](https://github.com/aragon/app-backend/commit/d633df3c6acbf4d28f8caa05ab41147440245fea))
* **simulation:** enhance simulation error handling and validate network input ([a803f03](https://github.com/aragon/app-backend/commit/a803f03fa631e556f3120a3c3f07c9508e61fd55))
* **simulation:** implement simulateDirectExecute for direct action simulations ([5dc169e](https://github.com/aragon/app-backend/commit/5dc169e3097a0481d43dded83537514516fe1124))

### Bug Fixes

* **ci:** write semantic-release dry-run log to RUNNER_TEMP to keep tree clean ([1d87169](https://github.com/aragon/app-backend/commit/1d87169dc15edb5e2a1b1125ecf4f696ba1d6183))
* **proposal:** improve out-of-order event handling and logging for proposal execution ([a432007](https://github.com/aragon/app-backend/commit/a432007167cf20dda53dba3ea7a19b82c5ef1e67))
* **proposal:** normalize cancelTxInfo to null ([84add54](https://github.com/aragon/app-backend/commit/84add54da3e35186888c200378cfc38525731ef7))
* **proposal:** normalize legacy boolean cancelTxInfo and fix schema default ([0041e71](https://github.com/aragon/app-backend/commit/0041e719a448b93e216593c8ad5c189bf60a08a2))
* **proposal:** update event registration to use type-safe log constants ([8ed9485](https://github.com/aragon/app-backend/commit/8ed94854a13feb0f99f29079a3d4ef0a71b4e117))
* **rabbitmq:** enhance stubRabbitmqSend to support additional routing options ([1a3514a](https://github.com/aragon/app-backend/commit/1a3514a9a2a02441c1c24a87bfe3fa3e25b1647d))
* **simulation:** use single-network validator for simulateDirectExecute schema ([87eb6c2](https://github.com/aragon/app-backend/commit/87eb6c229c4eaeabec4054a9a2963e9b5b51b37a))
* **test:** remove excessive timeout from tokenVoting tests ([6430931](https://github.com/aragon/app-backend/commit/6430931a68840e9f561ead33c1045215453c493c))
* **test:** remove exclusive focus from TokenVoting integration tests ([c877bce](https://github.com/aragon/app-backend/commit/c877bcec5433ab53561f66d33b2d38c5fc5c1cc2))

### Performance Improvements

* **db:** add compound indexes covering proposal and vote list sort paths ([8e5b5a6](https://github.com/aragon/app-backend/commit/8e5b5a67780918068c26777f62fcb222ec4a01d3))
## [0.27.0](https://github.com/aragon/app-backend/compare/v0.26.0...v0.27.0) (2026-06-09)

### Features

* **anvilRpc:** implement retry logic for RPC calls and add post-reset probe ([50c0989](https://github.com/aragon/app-backend/commit/50c0989f5e0d05f1541bd90e9152742ba2a9e99d))
* **api:** add global firstActive on member endpoint (BE-203) ([#1292](https://github.com/aragon/app-backend/issues/1292)) ([c5d4122](https://github.com/aragon/app-backend/commit/c5d412251666c692517f6158a9e64beee03e6cc8))
* **api:** add token totalSupply cache with 30-minute freshness ([e1996d7](https://github.com/aragon/app-backend/commit/e1996d76efd2b49423da52fbdc5771501c63f4ff))
* **api:** IPFS resolution for delegate statement metadata (BE-204) ([#1297](https://github.com/aragon/app-backend/issues/1297)) ([409294c](https://github.com/aragon/app-backend/commit/409294ce074755509cba7b5e52e48c3500b4ecb8))
* **api:** live totalSupply for escrowAdapter tokens (BE-221) ([#1298](https://github.com/aragon/app-backend/issues/1298)) ([a850e84](https://github.com/aragon/app-backend/commit/a850e84bb04229fae0ac64690ba7b32183f1dcc0))
* **api:** optimize delegators listing — two-pass log query + drop per-row VP math ([#1301](https://github.com/aragon/app-backend/issues/1301)) ([32b3211](https://github.com/aragon/app-backend/commit/32b32116ff8c99544eabbbbc41473294c7c45a2d))
* **api:** resolve delegate statements from IPFS (BE-204) ([#1291](https://github.com/aragon/app-backend/issues/1291)) ([85e243e](https://github.com/aragon/app-backend/commit/85e243eea97cfc0779a5cc41df7dc64973845f89))
* **APP-537:** rename DAO fields and update related logic. Add backward compatibility ([d7372d6](https://github.com/aragon/app-backend/commit/d7372d616fc2eb9905586d24a1d9cc10c490363c))
* **APP-539:** remove deprecated fields and update logic for linked accounts ([341ae13](https://github.com/aragon/app-backend/commit/341ae135868630c75d223fc893000d425e07835f))
* **batchVeHandler, capitalDistributorHandler:** refactor claim handling and deduplication logic ([1db90ff](https://github.com/aragon/app-backend/commit/1db90ff57bb5a37d5ff9c96cffe6ef4a6ad098c0))
* **batchVeHandler:** skip full DAO simulation test ([6186932](https://github.com/aragon/app-backend/commit/618693270ef0268dac1fda8fff676adfd818a602))
* **BE-143:** skip expensive crawl in findIncrementalId when previous proposal exists ([c233c6b](https://github.com/aragon/app-backend/commit/c233c6bb9306169555cf6ff452a9b4b711a07180))
* **BE-163:** scoped retryAll for crawler RPC errors ([#1186](https://github.com/aragon/app-backend/issues/1186)) ([76772a6](https://github.com/aragon/app-backend/commit/76772a6e4f9bd87f6d7db71ae794f8e262d26ce2))
* **BE-200:** integration test fixture for BE-160 governance rewards calculator ([#1247](https://github.com/aragon/app-backend/issues/1247)) ([4a06dc6](https://github.com/aragon/app-backend/commit/4a06dc62c7d0e3f647bca332f3ccb1cd28dc2d8a))
* **campaign+gauge:** campaign upload API, gauge reward distribution, and delegation batch sync migration ([#1128](https://github.com/aragon/app-backend/issues/1128)) ([5385654](https://github.com/aragon/app-backend/commit/538565426c687981b9c4ca97a66ac2af2dacb85b))
* **campaign:** add logo field to token data structure ([2bf92e8](https://github.com/aragon/app-backend/commit/2bf92e8e0b1126b446e6785f023ce6197bc6a1ac))
* **campaign:** add metadata extraction for createCampaign action ([7d56076](https://github.com/aragon/app-backend/commit/7d56076548abea0d09efed728da947e57a12103d))
* **campaign:** add network field to token projection and logo field to token data type ([035bb28](https://github.com/aragon/app-backend/commit/035bb28fedb4a7e276fce069410c71f162f36378))
* **campaign:** enhance campaign lifecycle tests and improve reward management logic ([f45f6ed](https://github.com/aragon/app-backend/commit/f45f6ed3d579af19c2752ff6cedd27143a37eaad))
* **campaign:** handle null logo values in token projection ([123539f](https://github.com/aragon/app-backend/commit/123539f4a72250d267628fb5bd09f385ee8844c9))
* **campaign:** implement parsing for createCampaign action with allocation aggregation ([787faf3](https://github.com/aragon/app-backend/commit/787faf3101db9f420ff244b5adcd6653dca45e93))
* **campaign:** implement syncTotalsFromRewards to update claimCount and totalClaimed ([63de0be](https://github.com/aragon/app-backend/commit/63de0be1da222c03b394b37e00b60f5e95ac4438))
* **campaign:** refactor metadata fetching to use parser functions ([cb66e55](https://github.com/aragon/app-backend/commit/cb66e55e71c95801885417d2c90c63109e2f0d32))
* **campaign:** remove isDraft filter from findDraftByMerkleRoot method ([c09ac69](https://github.com/aragon/app-backend/commit/c09ac694c774f4d71889be74e8b265022972a7d5))
* **campaign:** remove isDraft filter from findDraftByMerkleRoot method ([f207369](https://github.com/aragon/app-backend/commit/f20736983576c1047a6256bc8c3b8cce94a7a657))
* **campaign:** update test to verify non-draft CampaignMerkleRoot retrieval ([1e00cb4](https://github.com/aragon/app-backend/commit/1e00cb4a079ff07dce90d3d744a80283dc8c933a))
* **campaign:** update test to verify non-draft CampaignMerkleRoot retrieval ([1823dba](https://github.com/aragon/app-backend/commit/1823dbabb3d494f715d1f13e6876199a0d6dbc1d))
* **capitalFlow:** accept optional toBlock parameter and skip CapitalFlow Installation tests ([bd515f3](https://github.com/aragon/app-backend/commit/bd515f3dee7f24e2bfc8885b70e23e6b4076f02d))
* **citrea:** add mainnet deployed contract addresses (block 5471881) ([d820446](https://github.com/aragon/app-backend/commit/d8204467d43cd8a1371e2007214f96ee108c8668))
* **config:** reduce MAX_BLOCK_RANGE to 999 for mainnet configurations ([0dc2573](https://github.com/aragon/app-backend/commit/0dc2573591468daa7e5f52a5fb3bd929fc94a1d8))
* **crawler:** per-network MAX_BLOCK_RANGE cap + Citrea transfer sync test ([#1258](https://github.com/aragon/app-backend/issues/1258)) ([b486d69](https://github.com/aragon/app-backend/commit/b486d696fb469fd21ab3fb0f7fe4cf18a69ede4f))
* **crawlers:** implement batch handling for log processing ([1ccd34c](https://github.com/aragon/app-backend/commit/1ccd34c467cdb0685e1801cc2c60bd3bf7c9c4cb))
* **crawlers:** unused web3Helper replaced with tickContext ([f37d259](https://github.com/aragon/app-backend/commit/f37d2595d9fc5c9b5846d143cca11a4236339b5d))
* **crawler:** unit test ([092ea35](https://github.com/aragon/app-backend/commit/092ea358347d18df60dc0b4449ec5c36948c9111))
* **dao:** add chilizMainnet to EXPLORER_LAGGING_NETWORKS set ([5ffad9e](https://github.com/aragon/app-backend/commit/5ffad9e51fe23bd4e830920b79da3d3c457e4575))
* **dao:** add chilizMainnet to EXPLORER_LAGGING_NETWORKS set ([62c3bdb](https://github.com/aragon/app-backend/commit/62c3bdb712c63768310a05aaa6ec77185d139a7b))
* **decodeAction:** skip integration tests for decodeAction ([aeb88e5](https://github.com/aragon/app-backend/commit/aeb88e5b2e06f21a8d79c9c0557f61344c358114))
* **decoder:** add support for nested actions in execute/createProposal calls ([cb585f7](https://github.com/aragon/app-backend/commit/cb585f710dd606378301eb78af8a88f2e0040e8b))
* **decoder:** enhance metadata handling for nested cross-DAO updates ([aae246f](https://github.com/aragon/app-backend/commit/aae246fc366b8cbb8bf2a894079bb486f52ddbdd))
* **decoder:** ensure value is always a string in toRawAction function ([b248f0d](https://github.com/aragon/app-backend/commit/b248f0db002037266ae7feb0c691560829523f18))
* **decoder:** fetch and attach proposal metadata in createProposal action ([ca95567](https://github.com/aragon/app-backend/commit/ca9556798467cb78535c41beafed95020e8ca322))
* **decoder:** simplify metadata origin key determination for actions ([4038173](https://github.com/aragon/app-backend/commit/4038173a739e89ca9a01a64f369835196991f7b5))
* **decoder:** update createCampaign action to zero totals while attaching metadata ([ce0624d](https://github.com/aragon/app-backend/commit/ce0624dfda1c6e6fc9a03bda3698cb5b1748a8b1))
* **delegateChangedSync:** add admin API to force sync historical delegation events ([#1242](https://github.com/aragon/app-backend/issues/1242)) ([0e6dcf2](https://github.com/aragon/app-backend/commit/0e6dcf2e360055b88422e9be27a7b66f91a98dcf))
* **delegation:** enhancements to the voting power and delegation APIs with integration test ([#1300](https://github.com/aragon/app-backend/issues/1300)) ([db9ff37](https://github.com/aragon/app-backend/commit/db9ff370cd17d827918aaf5bc9b6457869764416))
* **delegationEvents:** stub CoinGeckoHelper and adjust blockLimit for tests ([fec2dba](https://github.com/aragon/app-backend/commit/fec2dba7cdcfd337233528de51e6a56ec19701b3))
* **dex-quoter:** dedicated bottleneck per network for DEX RPC calls (BE-205) ([cd56ddb](https://github.com/aragon/app-backend/commit/cd56ddba56dc8a6a2463f80df9a812f4c3e04198))
* **docker:** revert back the cache and image building ([e7d65a9](https://github.com/aragon/app-backend/commit/e7d65a96abdca352fd2f20824bd9fb1007705c79))
* **docker:** switch to slim variant of Node.js for builder and release stages ([86aecbb](https://github.com/aragon/app-backend/commit/86aecbb3e639ef8707a6a4f50b7da56f7eb0f568))
* **fetchRetry:** add timeout cleanup to prevent memory leaks ([59e98e8](https://github.com/aragon/app-backend/commit/59e98e824e1554cf4b777714b4cc6aa94949986e))
* **gauge:** add endpoint for retrieving gauge reward distribution by gauge ([#1254](https://github.com/aragon/app-backend/issues/1254)) ([ba0abf3](https://github.com/aragon/app-backend/commit/ba0abf345ede66e87e7430d8578efc395694fedd))
* **governance:** add governance reward start block configuration and resolve logic ([3b6509a](https://github.com/aragon/app-backend/commit/3b6509a9a352c10e23e0c4038a3c6e03bd3a1659))
* **governanceBatchHandler:** add tests for ExitQueuedV2 event handling and DaoMetrics deduplication ([771bd6e](https://github.com/aragon/app-backend/commit/771bd6e7f336ceab0dbcfa20b3975efaf2f41d9b))
* **governance:** implement governance rewards distribution and related API endpoints ([af2a712](https://github.com/aragon/app-backend/commit/af2a71271933bc93e1a9aea0d029be53e1177592))
* **governance:** optimize member tracking and update block timestamp retrieval ([8ea4649](https://github.com/aragon/app-backend/commit/8ea4649d5621b41e6584596fa894e2a82fd26cec))
* **governanceRewards:** add validation for lookbackDate and enhance distribution logic ([6bd1c5a](https://github.com/aragon/app-backend/commit/6bd1c5aa585f7fdd497638c27216676b4bb28b5c))
* **governance:** update governance reward start blocks to support multiple values ([427d42c](https://github.com/aragon/app-backend/commit/427d42c0f9a44085aa4ab51f195526a382379be5))
* **governance:** update minProposal Vp type to string  in decode action and handle null responses for pastVeTokenSupply ([#1304](https://github.com/aragon/app-backend/issues/1304)) ([3878a58](https://github.com/aragon/app-backend/commit/3878a58a49f3735237ad8cdd12d640ede77dca1f))
* **governanceVeBatchHandler:** adjust block range and enhance batch processing logic ([b9b3ab9](https://github.com/aragon/app-backend/commit/b9b3ab904b18db54e6e3d520f9047d97d18f4415))
* **governanceVeBatchHandler:** refactor makeLog function for cleaner code ([dfe9df1](https://github.com/aragon/app-backend/commit/dfe9df1232f3c4d919d70367242212ccdc19348e))
* **governanceVeHandler:** add tests for exit cancellation and log sorting ([c761fb2](https://github.com/aragon/app-backend/commit/c761fb27938c19538ad058002023819c89ac192a))
* **handlers:** improve claim deduplication, batch handler safety, and test coverage ([16338c6](https://github.com/aragon/app-backend/commit/16338c6405c7cb64d4e3ade31a3322c93ec48f98))
* **hemi:** add integration tests for Hemi mainnet and enhance evmExplorerClient ([9eba6bb](https://github.com/aragon/app-backend/commit/9eba6bb3b0eb40fef2e6768312d5142b7cc69d19))
* **index:** add additional indexes to member, proposal, transaction, and vote models ([b42219f](https://github.com/aragon/app-backend/commit/b42219f8522562976dea250eb82b75154055412a))
* **infra:** add cluster mode for indexer and transfers services (BE-215) ([#1278](https://github.com/aragon/app-backend/issues/1278)) ([ed2c84e](https://github.com/aragon/app-backend/commit/ed2c84e1e62c22968ea5306b934897e8d449979a))
* **infra:** add pre-release version to staging deploy notification ([22adc6a](https://github.com/aragon/app-backend/commit/22adc6ab78764e822dbe6e6688cb62fd6fbcb0e4))
* **infra:** add Slack Bot Token API with threading and composite actions ([089248b](https://github.com/aragon/app-backend/commit/089248bf807a712a643553d8d0dbf480f5e6a574))
* **infra:** add SLACK_PLATFORM_GROUP_ID for team mentions on deploy failure ([a070f73](https://github.com/aragon/app-backend/commit/a070f73844b209cde28f7cce6b38757488ab39a0))
* **infra:** add staging changelog to Slack for team testing ([dd9ea19](https://github.com/aragon/app-backend/commit/dd9ea19d991b64afe2705cb9aff380e54dfc25d9))
* **infra:** auto-sync main back to development after release ([#1288](https://github.com/aragon/app-backend/issues/1288)) ([14b626a](https://github.com/aragon/app-backend/commit/14b626ab469ecfd63b2b0ccba2f3d16795d4a430))
* **infra:** remove CHANGELOG.md, no longer generated by semantic-release ([5cb99b3](https://github.com/aragon/app-backend/commit/5cb99b3b8bbd8dc98176eafad57ad42bc49f3d47))
* **infra:** restore CHANGELOG.md + PR-based main→dev sync ([#1290](https://github.com/aragon/app-backend/issues/1290)) ([c38d7b6](https://github.com/aragon/app-backend/commit/c38d7b6187f22360478ad138a60ebc41dc8dd8b8))
* **integration:** update 1Password CLI action to specific version ([#1360](https://github.com/aragon/app-backend/issues/1360)) ([3eb6002](https://github.com/aragon/app-backend/commit/3eb6002c5724c427ec7a5a858d5b1b60daf485e6))
* **ipfs:** add support for Pinata public gateway and enhance metadata fetch logic ([#1307](https://github.com/aragon/app-backend/issues/1307)) ([99da2f7](https://github.com/aragon/app-backend/commit/99da2f7e1e07c6e79abb53649d08fab32cae3058))
* **ipfs:** change error logging to warning for metadata fetch failures ([20abd0c](https://github.com/aragon/app-backend/commit/20abd0c96c2f70eeedfbe5b6a1a3c2206a424b55))
* **katana:** add proper address for migration for katana reward ([#1198](https://github.com/aragon/app-backend/issues/1198)) ([95f4d01](https://github.com/aragon/app-backend/commit/95f4d010b431f3442c58ff1446d36d2bc619086f))
* **logDelegateChanged:** implement countActiveDelegationsForMembers method and update metrics ([#1230](https://github.com/aragon/app-backend/issues/1230)) ([1ddab4b](https://github.com/aragon/app-backend/commit/1ddab4b577ead2a72b085e1c1e338621357f309b))
* **logDelegateChanged:** optimize delegation counting logic and enhance tests ([#1302](https://github.com/aragon/app-backend/issues/1302)) ([dbd9238](https://github.com/aragon/app-backend/commit/dbd923864a584c8c09e8cca092f6bc58b70fba50))
* **logger:** hide RPC API keys in URLs sent to logz.io and sentry ([#1257](https://github.com/aragon/app-backend/issues/1257)) ([468ba33](https://github.com/aragon/app-backend/commit/468ba33c2792ba655bf8450ebee73975448f6b9c))
* **logProcessing:** simplify log parsing stubs and clean up test setup ([62804dd](https://github.com/aragon/app-backend/commit/62804dddcda7243bc7645f9544e0c2c63071b75c))
* **member:** add network-scoped lastActive metric on member profile ([#1270](https://github.com/aragon/app-backend/issues/1270)) ([b887b04](https://github.com/aragon/app-backend/commit/b887b04814d2f534ac45a351f11c70b757e14e58))
* **member:** delegators API for an address by token (BE-202) ([#1262](https://github.com/aragon/app-backend/issues/1262)) ([ed54d74](https://github.com/aragon/app-backend/commit/ed54d74461376f94fc0ce0cb9696c55c5159083f))
* **member:** optimize getByTokenAddress to fetch balance, voting power, and delegate in parallel ([64f9aa8](https://github.com/aragon/app-backend/commit/64f9aa86712e334cc079b4f784cfbd61d1bfd04d))
* **networks:** add Citrea testnet and mainnet chain support ([3a8fdcc](https://github.com/aragon/app-backend/commit/3a8fdcc72f39fc2b55d9d534a101ba5d4be8e2d3))
* **networks:** add Hemi mainnet to networks enumeration ([45930bc](https://github.com/aragon/app-backend/commit/45930bcba92dad00dbc5fe323e6adf2b0d2e9541))
* **networks:** add support for Hemi mainnet in various configurations ([9e19349](https://github.com/aragon/app-backend/commit/9e1934909c1d811ba60c0b7bb3865e212e647bdd))
* **pairData:** add includeSubDaos parameter to control subDAO  ([#1157](https://github.com/aragon/app-backend/issues/1157)) ([df35b10](https://github.com/aragon/app-backend/commit/df35b108cde68b10447df1947204e1492386bb88))
* **pluginMetrics:** add findGlobalLastActivity method and update member lastActive ([fe4d87e](https://github.com/aragon/app-backend/commit/fe4d87e6b0ef0facc8797709dbd904e99c5fd8b5))
* **pluginMetrics:** improve findGlobalLastActivity method and enhance test cases ([a94f133](https://github.com/aragon/app-backend/commit/a94f13310e7ebf0ea742988937130225e708cf46))
* **proposal:** change minProposerVotingPower type to string and add migration for existing data ([#1299](https://github.com/aragon/app-backend/issues/1299)) ([cefa079](https://github.com/aragon/app-backend/commit/cefa079e749ab95079b587d61830602eb81cec20))
* **proposal:** improve error handling for unresolved daoId in pagination queries ([63289d1](https://github.com/aragon/app-backend/commit/63289d1883c56964edbe452fbce649a13cf9dbe8))
* **proxyToken:** enhance token creation by stubbing on-chain reads and removing unnecessary checks ([414597f](https://github.com/aragon/app-backend/commit/414597f17d125cff3c4580c0e3e58c30c29e5f9e))
* **rates:** on-chain DEX quoter for token prices (BE-205) ([a7be7cc](https://github.com/aragon/app-backend/commit/a7be7cc6b2a9f91f392ed5eeaadc77dc064f55c9))
* **rates:** use DEX quoter to price tokens on non-CoinGecko chains (BE-205) ([2d1b94f](https://github.com/aragon/app-backend/commit/2d1b94f1dfd29022fa6fdb72f00abecb76e290dd))
* **release:** enhance release summary generation by tracking previous staging deployment ([1c425c7](https://github.com/aragon/app-backend/commit/1c425c7488eedb138e97a795fa2031e1ebc78f52))
* **release:** improve commit filtering in release summary generation ([79f28b4](https://github.com/aragon/app-backend/commit/79f28b4f785b28b797a5dde9e05ba00311e36ef3))
* retry improvements, governance escrow fix & GaugeVoter decoding ([#1190](https://github.com/aragon/app-backend/issues/1190)) ([704caf1](https://github.com/aragon/app-backend/commit/704caf1423cbc4a99c2224b7531fc64e487e9a51)), closes [#1186](https://github.com/aragon/app-backend/issues/1186)
* **retryRequest:** update warning message for server error retries ([66365d9](https://github.com/aragon/app-backend/commit/66365d9e72acf0083df1f1b79d5f89dccb253bc9))
* **reward-generation:** add configuration for early reward generation and enhance error handling ([#1183](https://github.com/aragon/app-backend/issues/1183)) ([437f1a9](https://github.com/aragon/app-backend/commit/437f1a94bc6be1ac4365a1b6979a25249a1fa36c))
* **tests:** remove deprecated tests and clean up spec files ([2f435c0](https://github.com/aragon/app-backend/commit/2f435c0e6f9964b95c7017e34addfd985a3527c3))
* **transaction:** update index to use 'token.address' for improved query performance ([e12c840](https://github.com/aragon/app-backend/commit/e12c840fc2f81fa742003cb04cf8dad8a4523be6))
* **unit-dep:** update Docker setup for unit-dep image and tests ([b279f0e](https://github.com/aragon/app-backend/commit/b279f0e8e01d43b518f722dfa768236fb8404ee5))

### Bug Fixes

* add error handling for catch-up logic and improve test coverage ([d0d8e31](https://github.com/aragon/app-backend/commit/d0d8e31501f1ee51c6856c9d13c27f88d9b89c3f))
* add proper field renaming; remove subdao from api contract ([050b8aa](https://github.com/aragon/app-backend/commit/050b8aa0cd5ff108f4773fd14279143442f64d5f))
* address pr issues ([80e7c6a](https://github.com/aragon/app-backend/commit/80e7c6a57a7b33056d6bb8ac978e950d71a0937f))
* **api:** add catch handlers to fire-and-forget promises in totalSupplyRefresh ([70f9d2a](https://github.com/aragon/app-backend/commit/70f9d2a0e8578aba17de531c7587c526f0718ae0))
* **api:** block prototype-pollution via pagination date props (BE-219) ([#1284](https://github.com/aragon/app-backend/issues/1284)) ([07bfc2d](https://github.com/aragon/app-backend/commit/07bfc2d711551a615b48bcd6887d041c9ca69b44))
* **api:** make totalSupply refresh fire-and-forget and update tests ([d021c64](https://github.com/aragon/app-backend/commit/d021c6491c0fb6a797c59b0fdcd351cd68e0e0b3))
* **APP-87:** add pluginAddress field to Vote schema and update related queries ([ed72314](https://github.com/aragon/app-backend/commit/ed72314b537451eb739f1f62082b4a953d7654d7))
* **assets:** route Citrea token balances through Blockscout v2 ([#1261](https://github.com/aragon/app-backend/issues/1261)) ([1f629ed](https://github.com/aragon/app-backend/commit/1f629ed0bbe0ae6c93d5a3895db53d0538fb5475)), closes [#2](https://github.com/aragon/app-backend/issues/2) [#3](https://github.com/aragon/app-backend/issues/3)
* **auth:** correct admin token assertion to prevent null deref crash (BE-231) ([b5ede10](https://github.com/aragon/app-backend/commit/b5ede1074b4cc21e1414424592e3b9d6545dc00f))
* **auth:** match stored token type IJwtAuthType.auth in admin assert ([545152a](https://github.com/aragon/app-backend/commit/545152a26ac3698050163be39550b6202226a666))
* **BE-143:** use $lte in findLastSavedProposal to handle same-block proposals ([1bbe7a0](https://github.com/aragon/app-backend/commit/1bbe7a0ca0fc9e9a859a575870640b062be08664))
* **BE-155:** suppress PluginSlug error log for uninstalled plugins ([#1169](https://github.com/aragon/app-backend/issues/1169)) ([25bd36f](https://github.com/aragon/app-backend/commit/25bd36fa1a02fc457eac9a17a92819a9d5d0103e))
* **BE-156:** generalize batch size error pattern for zkSync RPC ([#1170](https://github.com/aragon/app-backend/issues/1170)) ([01c970f](https://github.com/aragon/app-backend/commit/01c970f7ec05763e0f329e431461c0475b0b4b91))
* **blockchainLogCrawler:** update getServiceStartBlock to return block and isExisting status ([#1175](https://github.com/aragon/app-backend/issues/1175)) ([8eb4ffe](https://github.com/aragon/app-backend/commit/8eb4ffe270330bc755b2d724e0622cacb0bc9594))
* bound delegate-statement endpoint to total deadline ([a406399](https://github.com/aragon/app-backend/commit/a4063990bedb16b400b5c53f12fae5a88bbb4d47))
* **campaign:** ensure stale reward IDs are preserved during payout processing ([fde53ae](https://github.com/aragon/app-backend/commit/fde53ae05d94d04a5dc3adc97c57c078f766e7ce))
* **campaign:** ensure stale reward IDs are preserved during payout processing ([9a37caa](https://github.com/aragon/app-backend/commit/9a37caa2c9afb42c1d0c4c2eef15275d7220cc6c))
* **campaign:** persist totalClaimed on existing reward docs in payoutClaimedBatch ([97cbb37](https://github.com/aragon/app-backend/commit/97cbb37b2d2f9752c6332935a080b0aeeca6b747))
* **ci:** exclude package.json from biome formatter ([d49bc5b](https://github.com/aragon/app-backend/commit/d49bc5bd93a106f49cbb3011aadef6e037453983))
* **config:** set correct FROM_BLOCK for Citrea testnet and mainnet ([1aad66f](https://github.com/aragon/app-backend/commit/1aad66fd9a8703a2086c12262fcf73564ff318e9))
* **config:** set OFFSET_TO_BLOCK to 4 for Citrea (match Arbitrum settings) ([fbcab90](https://github.com/aragon/app-backend/commit/fbcab9071927c0037a49b7ed9a487ac688d35c49))
* **contract-helper:** replace create with findOneAndUpdate for upsert functionality ([#1181](https://github.com/aragon/app-backend/issues/1181)) ([cb896e4](https://github.com/aragon/app-backend/commit/cb896e46063707a3744083614eb06cd8984f6487))
* **crawler:** enhance error handling in crawlerErrorHandler for improved RPC error messages ([#1191](https://github.com/aragon/app-backend/issues/1191)) ([6c21511](https://github.com/aragon/app-backend/commit/6c21511cfea5d6248ebe315bb3ac9c32d1ec65a7))
* **crawlers:** reset crawling flag in finally to prevent stuck re-entry guard ([75a7790](https://github.com/aragon/app-backend/commit/75a77905afe42560355f9292b303856ea0d0c43b))
* **crawlers:** reset crawling flag in finally to prevent stuck re-entry guard ([2c7e61e](https://github.com/aragon/app-backend/commit/2c7e61eb394d4f34584c485bc5567f3912efaee9))
* **decode-action:** biome json config fixed and formatting ([dd5586e](https://github.com/aragon/app-backend/commit/dd5586e57fae5c980f2113581a8d3796c3fef973))
* **decode-action:** improve campaign create action decoding and add error handling ([ed31224](https://github.com/aragon/app-backend/commit/ed31224627aef6551921f9f88b701e4548d256d1))
* **decode-action:** improve campaign create action decoding and add error handling ([63ea189](https://github.com/aragon/app-backend/commit/63ea1897e72651065d7b1ce5bdb9196170f08b75))
* **dex-quoter:** make public APIs return null on infra/config failures (BE-205) ([ef1bb5e](https://github.com/aragon/app-backend/commit/ef1bb5ec02e079429e8b3f73ac58144a9e595e19))
* extend DAO indexing status ([#1243](https://github.com/aragon/app-backend/issues/1243)) ([bf0a402](https://github.com/aragon/app-backend/commit/bf0a4024c99f8b4959e3dacbb237ee083cbbee19))
* **gateway:** skip totalSupply update when RPC returns 0n ([075e638](https://github.com/aragon/app-backend/commit/075e638f6ef7581cd559af7e2bbc6582a25c257d))
* **governance:** correct governance reward start block for Ethereum Mainnet ([cc05765](https://github.com/aragon/app-backend/commit/cc05765a151e1b0028f4e7a52c60f7a1671ff6fd))
* **governance:** implement delegation check and update delegateReceiverAddress in deposit method ([977b2c5](https://github.com/aragon/app-backend/commit/977b2c5e6ea0c08286f9182dde82638c57ca8d37))
* **governance:** refine delegation check logic and update test handler ([7948eec](https://github.com/aragon/app-backend/commit/7948eec39b3a2b6a2fba03be82404bf5344ac1bd))
* **governance:** update governance handling to use escrow address and improve metrics updates ([031b8b3](https://github.com/aragon/app-backend/commit/031b8b30bfa22cc273913a7da799db4461b516d5))
* **governance:** update token delegation snapshot timestamp for accurate voting power calculation ([668143c](https://github.com/aragon/app-backend/commit/668143c336e760c99b7d56a2601415375545b428))
* handle null Blockscout URL, use Blockscout-only for Citrea, fix unit test ([c22f88f](https://github.com/aragon/app-backend/commit/c22f88f28e3e8a4a9c8a94493a7da5124effc361))
* implement guard for single active hotfix ([b38b18d](https://github.com/aragon/app-backend/commit/b38b18d3d1490b82814e74ab02bd01502d1cd8b7))
* **infra:** address PR review feedback ([d19c0d0](https://github.com/aragon/app-backend/commit/d19c0d06ff45b81c93b106077dde338fac55233b))
* **infra:** align Slack notifications with frontend patterns ([e706545](https://github.com/aragon/app-backend/commit/e706545c834090d2fe3df5726fd8efc258871c74))
* **infra:** cap auto workers to 1/4 of CPUs to avoid starving other services ([#1281](https://github.com/aragon/app-backend/issues/1281)) ([7d01f41](https://github.com/aragon/app-backend/commit/7d01f41a2e037a0480f7d37678fd0f832417058c))
* **infra:** cap cluster workers to 70% of CPUs ([#1282](https://github.com/aragon/app-backend/issues/1282)) ([f4d8c7b](https://github.com/aragon/app-backend/commit/f4d8c7b3b6db9472276aafbf3f1238b2693f0fa7))
* **infra:** deduplicate changelog entries instead of limiting ([8f92ab9](https://github.com/aragon/app-backend/commit/8f92ab9bff8e63d56f5d2465ccb0a2d839ee74ae))
* **infra:** drop [@platform](https://github.com/platform) mention from deploy slack notifications ([#1279](https://github.com/aragon/app-backend/issues/1279)) ([a6d9566](https://github.com/aragon/app-backend/commit/a6d95667c5b62a74b8ff13fbf4810f48e6eef7ba))
* **infra:** limit changelog to 15 items per section with overflow count ([d4db6ba](https://github.com/aragon/app-backend/commit/d4db6bab263e7e3aa5eef505a16adbf981a8f06a))
* **infra:** load Slack secrets directly in e2e job to avoid masked outputs ([45940a5](https://github.com/aragon/app-backend/commit/45940a5df7a77ac36a9c69c879b33da69514a6c4))
* **infra:** move Slack secrets loading before op:// env vars are set ([c04a38b](https://github.com/aragon/app-backend/commit/c04a38b3d45b87c9b304c5eefd8fe00cbaeebbd7))
* **infra:** prevent 1Password cross-vault conflict in Slack secrets loading ([80770cf](https://github.com/aragon/app-backend/commit/80770cfc1ea22a34b08ecaed6b21d4164e68ee89))
* **migration:** enhance campaign create action decoding and improve logging ([f4baa97](https://github.com/aragon/app-backend/commit/f4baa974d37240cdc0ae15288dbbd07615205e3f))
* **migration:** implement campaign create action decoding migration ([f2522e8](https://github.com/aragon/app-backend/commit/f2522e8c329333fc0c04306613a33de657b7a7c9))
* **migration:** implement campaign create action decoding migration ([b5a687a](https://github.com/aragon/app-backend/commit/b5a687a34bc8afe882036f2a9b9a3a7db1931ffd))
* **multisig:** handle out-of-order proposal events when approveProposal=true (BE-144) ([3ed29a8](https://github.com/aragon/app-backend/commit/3ed29a816bf557d7e60722139676ad4d796c248c))
* **peaq:** skip native crawlers and clean up duplicate transactions ([db6717a](https://github.com/aragon/app-backend/commit/db6717a0b8e4d7eb2fd3b427e5a04b11f84048b5))
* **proxyToken:** ensure totalSupply is initialized to '0' in token information ([0c79e38](https://github.com/aragon/app-backend/commit/0c79e38945aaa7795696bf228650c6679625d42b))
* **proxyToken:** improve token info retrieval and set default values ([613b50d](https://github.com/aragon/app-backend/commit/613b50dd7ccc35b23af66c1c026b41a7b08f6a61))
* **proxyToken:** set default decimals to 0 for token information ([c65496e](https://github.com/aragon/app-backend/commit/c65496ec8ebc5e8911078cfbc9ad7e59521e28c6))
* **rates:** exclude fdv_usd from dead token market data check ([#1249](https://github.com/aragon/app-backend/issues/1249)) ([c2124d4](https://github.com/aragon/app-backend/commit/c2124d480fed0f34a00a98d783c67b9589b9d7ba))
* **test:** assert Blockscout integration tests return data instead of silently passing on null ([a5bfa05](https://github.com/aragon/app-backend/commit/a5bfa05ebbba9f83574a625638f574bd89a881b9))
* **tests:** skip RouteScan tests in unit-dep ([62fd55c](https://github.com/aragon/app-backend/commit/62fd55c235f0d0d4a9b96356578974229ae12280))
* **tool-launcher:** remove BackfillTokenDelegation from runners list ([7d23d15](https://github.com/aragon/app-backend/commit/7d23d15abcc61c4579937c4d5da66e54afdcbd4c))
* **tool-launcher:** remove unused BackfillTokenDelegation import ([7394af1](https://github.com/aragon/app-backend/commit/7394af13ba45f7c5f390cc90f5b1181c3a2b3714))
* **types:** add Citrea networks to IConfig NODES and BLOCKSCOUT_EXPLORER_API types ([ad1fa2d](https://github.com/aragon/app-backend/commit/ad1fa2d6dd69219e5068fa10974ea29ea1968b4b))
* use daoDb.network and improve comment casing ([c65dcda](https://github.com/aragon/app-backend/commit/c65dcdaafa1fa38426d8cce47e579e10ff7697df))
* use environment variables for tag and version handling and release processes ([4c51573](https://github.com/aragon/app-backend/commit/4c51573d1bd03afcf9a012774bbd8cde254db2d3))
* use environment variables for tag and version handling and release processes ([8ac1ed5](https://github.com/aragon/app-backend/commit/8ac1ed5ab3c23e2e16e5996bae6a00dc33466ef1))
* **ve:** persist blockTimestamp on Lock create in deposit and split paths ([06fb447](https://github.com/aragon/app-backend/commit/06fb44773c16e892f430d0738f08559dc8155365))

### Performance Improvements

* **api:** add missing indexes for slow API endpoints ([f9f2063](https://github.com/aragon/app-backend/commit/f9f20634f7cd53053c02ae7bdb2afb26100f14ac))
* **models:** add Plugin and LogPluginSetupProcessor indexes from [#1204](https://github.com/aragon/app-backend/issues/1204) ([f550ea2](https://github.com/aragon/app-backend/commit/f550ea2817ebed8699d5b30d1b7652397e51fd04))
# [0.26.0](https://github.com/aragon/app-backend/compare/v0.25.0...v0.26.0) (2026-03-13)


### Features

* **release:** staging to main ([#1187](https://github.com/aragon/app-backend/issues/1187)) ([4deb23e](https://github.com/aragon/app-backend/commit/4deb23e2bc0154d800fa6adb0b51116864df4a6e)), closes [#1157](https://github.com/aragon/app-backend/issues/1157) [#1169](https://github.com/aragon/app-backend/issues/1169) [#1170](https://github.com/aragon/app-backend/issues/1170) [#1171](https://github.com/aragon/app-backend/issues/1171)

# [0.25.0](https://github.com/aragon/app-backend/compare/v0.24.0...v0.25.0) (2026-02-18)


### Features

* **pairData:** add includeSubDaos parameter to control subDAO  ([#1157](https://github.com/aragon/app-backend/issues/1157)) ([#1163](https://github.com/aragon/app-backend/issues/1163)) ([3854b18](https://github.com/aragon/app-backend/commit/3854b18e9843a806e8593a30bc92468fd7940df0))

# [0.24.0](https://github.com/aragon/app-backend/compare/v0.23.1...v0.24.0) (2026-02-17)


### Bug Fixes

* **APP-476:** show subdaos proposals in all proposals ([#1140](https://github.com/aragon/app-backend/issues/1140)) ([c88787d](https://github.com/aragon/app-backend/commit/c88787d864aa180348b6a9588905779c48703931))
* **blockchain:** handle partial failures in getBlockReceipts and fallback to getLogsWithoutTopics ([0dd6840](https://github.com/aragon/app-backend/commit/0dd6840d46157bd850db14fcfb86aac877df060c))
* **blockchain:** handle partial failures in getBlockReceipts and fallback to getLogsWithoutTopics ([c8f8b6d](https://github.com/aragon/app-backend/commit/c8f8b6d9ceb71c056ba1169228cca38835b6e1ae))
* change contract detection logic ([05aa3ea](https://github.com/aragon/app-backend/commit/05aa3ea5d0a53d2b3b10d4790af4b4107f67f81f))
* **decodeAction:** enhance parameter decoding for function signatures with tuples ([#1106](https://github.com/aragon/app-backend/issues/1106)) ([2649097](https://github.com/aragon/app-backend/commit/2649097337d045d019306303e850cb4d7b1f8796))
* **decodeAction:** remove redundant CoinGecko call for testnet tokens (#BE-131) ([#1126](https://github.com/aragon/app-backend/issues/1126)) ([7cb25d5](https://github.com/aragon/app-backend/commit/7cb25d59c573d76671015837f70bbb71db443cb6)), closes [#BE-131](https://github.com/aragon/app-backend/issues/BE-131)
* **metadata:** resolve policyKey not mapping to processKey in policy data (#BE-132) ([#1127](https://github.com/aragon/app-backend/issues/1127)) ([03142e2](https://github.com/aragon/app-backend/commit/03142e27001582c5dd801e993b53b007e2ab0d17)), closes [#BE-132](https://github.com/aragon/app-backend/issues/BE-132)
* **migration:** correct migration files retrieval and ensure index synchronization ([f05f88c](https://github.com/aragon/app-backend/commit/f05f88cedae7809bf1437ebcfed27bd195405d98))
* **migration:** remove unnecessary non-null assertion in executeMigration call ([7fa8da2](https://github.com/aragon/app-backend/commit/7fa8da2597d769052e3e4c227c5b02e37ec2a478))
* **proposal:** handle RPC inconsistency in `findIncrementalId` causing proposal drop  ([#1107](https://github.com/aragon/app-backend/issues/1107)) ([fb9dcbc](https://github.com/aragon/app-backend/commit/fb9dcbc22b4b3b30f0a326b3372ff7f5f085c992))
* **proposal:** update error logging to include parsed event arguments ([#1116](https://github.com/aragon/app-backend/issues/1116)) ([f8cca01](https://github.com/aragon/app-backend/commit/f8cca012b11acfd6b065a2b7b72e0855064fc28d))
* sync package.json and yarn.lock with development ([f62b3b9](https://github.com/aragon/app-backend/commit/f62b3b9fb14c48f0ddbc91d7410eaed9aec21b5f))
* **taskScheduler:** add shutdown handler cleanup and parallelize RatesService tasks ([#1119](https://github.com/aragon/app-backend/issues/1119)) ([5ed642f](https://github.com/aragon/app-backend/commit/5ed642f6df93f7cb643d228d5945220a2c163c3d))
* **tests:** remove unnecessary variable assignment in blockchainLogCrawler tests ([b075210](https://github.com/aragon/app-backend/commit/b075210a9476544a7569ed5edd488d87d00d8d00))


### Features

* add feeType property to settings and update related logic ([45cf2cf](https://github.com/aragon/app-backend/commit/45cf2cff0865dcb142bf1ab096d02e94af8228d9))
* **aggregation:** add isPolicy parameter to plugin handling ([61b2c62](https://github.com/aragon/app-backend/commit/61b2c62552d88a659843a217a373fcc32fc4e8fc))
* **aggregation:** refine match conditions for isPolicy handling in aggregation logic ([342fbd9](https://github.com/aragon/app-backend/commit/342fbd90ea1510c2fb95f25400f0a7a90433a7ad))
* **APP-416:** implement dispatch simulation controller and related utils for processing summaries ([4cd0258](https://github.com/aragon/app-backend/commit/4cd02585fe8a358450bffba7cc4ef2686eb16cef))
* **asset:** add 'onlyParent' filter option and update DAO address handling ([9b9ae88](https://github.com/aragon/app-backend/commit/9b9ae882beec8b8caa3da214817c803d418ce6ac))
* **asset:** add spam handling fields and logic for token management ([9340121](https://github.com/aragon/app-backend/commit/934012171525a50533207810478efceba522a0f0))
* **asset:** add spamCount to pagination metadata and update related types ([1d57614](https://github.com/aragon/app-backend/commit/1d576143d32c07b3acd6f562e8645944795b17d8))
* **asset:** enhance asset retrieval to support multiple DAO addresses and improve pagination logic ([426f9a9](https://github.com/aragon/app-backend/commit/426f9a94005cd23db1e67df7dca26583e3b1a692))
* **asset:** simplify TVL calculation and improve aggregate response handling ([739c493](https://github.com/aragon/app-backend/commit/739c4930db484de79b38bec7998c495b5b4ce996))
* **asset:** streamline total records calculation in aggregation pipeline ([57f46b9](https://github.com/aragon/app-backend/commit/57f46b9d7524e2be1728716d6e284ed516ed85d1))
* **asset:** streamline total records calculation in aggregation pipeline ([cd63981](https://github.com/aragon/app-backend/commit/cd63981a4ec34025eb655a4d4296fff04749dae3))
* **asset:** update amount calculation to handle null values ([a99a7ff](https://github.com/aragon/app-backend/commit/a99a7ff2acaad20ae1cd486c2274c88acbcc0548))
* **blockchainLog:** increment lastSync value by 1 in progress tracking ([#1125](https://github.com/aragon/app-backend/issues/1125)) ([b03600a](https://github.com/aragon/app-backend/commit/b03600a5c78c6062dacd88f39df502d25427cfec))
* cache smart contract bytecode ([#1094](https://github.com/aragon/app-backend/issues/1094)) ([b0f421b](https://github.com/aragon/app-backend/commit/b0f421b754e5860b1b138205c2ccf6f193ee8e1b))
* **common:** add additional error messages for request timeouts ([d789d8d](https://github.com/aragon/app-backend/commit/d789d8d6a5e1ce2440bc39a966ffee70a41a328a))
* **common:** add additional error messages for request timeouts ([aa8e5e8](https://github.com/aragon/app-backend/commit/aa8e5e82d020e6485f19726c12aaefd75198a078))
* **common:** add error message for query exceeding max results ([8a67a84](https://github.com/aragon/app-backend/commit/8a67a845f892fa7d7ecc8b4792aaed6fd9a27992))
* **common:** add error message for query exceeding max results ([407b321](https://github.com/aragon/app-backend/commit/407b321b20a1ff539bf525b3d71d6ec1e8350716))
* **dao:** add optional onlyParent parameter to DAO retrieval methods ([dc595e1](https://github.com/aragon/app-backend/commit/dc595e10b918a5d40b2d711578fd1864176f1661))
* **dao:** handle null subDaos in lookup for improved DAO retrieval ([a405b53](https://github.com/aragon/app-backend/commit/a405b539133b7a462af468f7297ce9c45bc5ac47))
* **dao:** implement parent-child relationships for DAOs with subDaos and parentDao fields ([056f326](https://github.com/aragon/app-backend/commit/056f3263fb675b4d02632fedebb4fc6cca752131))
* **dao:** implement WithoutPlugins API methods for DAO retrieval and pagination ([6c92a89](https://github.com/aragon/app-backend/commit/6c92a89e561f7870086c5545f6f9aea431a3d4f4))
* **dao:** refactor plugin retrieval methods to support multiple DAO addresses ([01ee89a](https://github.com/aragon/app-backend/commit/01ee89ae22f877490b9fd721843d272134134e8f))
* **db:** remove unused import for NetworksEnum to clean up code ([66c3002](https://github.com/aragon/app-backend/commit/66c3002fd94a3b63ee9906a2e5636dc33264abfe))
* debug simulation ([0ab4472](https://github.com/aragon/app-backend/commit/0ab4472345cbc3db71ac0e5c41089bdeb68f7686))
* **dependencies:** update package versions for improved stability and features ([8eedb02](https://github.com/aragon/app-backend/commit/8eedb02107d336844a00b88c550c90bd7d7671be))
* **dispatchSimulation:** combined dispatchSimulation logic into a module; added unit tests ([4559148](https://github.com/aragon/app-backend/commit/45591489e0d99d82cc95e4dd8de989edae16f2b1))
* **ens:** enhance ENS validation and expiration checks for improved accuracy ([cf6ac52](https://github.com/aragon/app-backend/commit/cf6ac52d2e2b7943209be31df2e3454e02964efe))
* **fix:** confict on dev todo ([21d2c96](https://github.com/aragon/app-backend/commit/21d2c96e939f109bf6ac29b0a8e00fd93084a2b4))
* **governance:** add ExitCancelled event handling and resync tool for DAO governance ([f480097](https://github.com/aragon/app-backend/commit/f480097fe48a03b9d6aea5f8475eac46ba9af785))
* **ipfs:** add support for multiple IPFS gateways ([#1134](https://github.com/aragon/app-backend/issues/1134)) ([43f7bf7](https://github.com/aragon/app-backend/commit/43f7bf7b59c4da23caac19a80b4afad995eab329))
* **metadata:** enhance DAO metadata handling with session support and improve session management ([e3058bd](https://github.com/aragon/app-backend/commit/e3058bd91b13eb72dd8377931d0c07264832716f))
* **metadata:** fixed warnings ([a86ab7c](https://github.com/aragon/app-backend/commit/a86ab7c8cfb7627dce9003fcaa469a13044c2df6))
* **metadata:** implement metadata refetching logic and related models ([3b92fad](https://github.com/aragon/app-backend/commit/3b92fad18db5081fe99023211848a43e38bf34ec))
* **metadata:** implement metadata refetching mechanism with retry logic ([#1081](https://github.com/aragon/app-backend/issues/1081)) ([db61fed](https://github.com/aragon/app-backend/commit/db61fed64d66523688642d16577070dc222b0236))
* **metadata:** refactor metadata handler tests to remove unused logInfo and improve clarity ([0a34769](https://github.com/aragon/app-backend/commit/0a347695a4a10e11b99532bad888fc10c1ce9ce5))
* **metadata:** remove unused parent-child relationship properties from LogMetadata ([06f95cf](https://github.com/aragon/app-backend/commit/06f95cfaab84cb5e2192e7b9aa49edb8c4f33af4))
* **metadata:** simplify DAO metadata update logic and remove parent-child relationship handling ([54f3cee](https://github.com/aragon/app-backend/commit/54f3ceeeae9aaab2fdb75634bb26b227197fcfcd))
* **metadata:** update metadata handling to parse raw data and improve test coverage ([6bd4348](https://github.com/aragon/app-backend/commit/6bd4348b75ef4f0832cbcc83c8f8b2cb7675672b))
* **plugin:** add interfaceType filter for policy retrieval in findPoliciesByDao ([dd6f7ca](https://github.com/aragon/app-backend/commit/dd6f7ca97c11b4c7a833015061b2cc920ad14a95))
* **plugin:** add isPolicy filter to plugin handling ([010ad14](https://github.com/aragon/app-backend/commit/010ad143e1594210fe2ff99239a9307dcce55ed2))
* **plugin:** enhance plugin settings and token aggregation with additional fields ([27f8193](https://github.com/aragon/app-backend/commit/27f8193e04125cb0113ff9751cac0c3284b5207a))
* **plugin:** update deleteSlug parameter to accept plugin object ([02f31a0](https://github.com/aragon/app-backend/commit/02f31a06932a56d447369d7cf9f9a48720bfab7e))
* **plugin:** update filter criteria to exclude policies and specific interface types ([e6b3476](https://github.com/aragon/app-backend/commit/e6b3476555109acc165134493e377e6f35c50144))
* **policies:** update import statement for NetworksEnum to use type syntax ([29bc5f9](https://github.com/aragon/app-backend/commit/29bc5f9e0bbb8b818c1dbd7011f4b4969ebc68f9))
* **policy:** add support for DrainBalanceSource and improve event handling ([53b8218](https://github.com/aragon/app-backend/commit/53b82184f2a8eb78ce50155d8a3ac41c6b8bbf5d))
* **policy:** enhance policy detection and processing logic in plugins ([65b5efd](https://github.com/aragon/app-backend/commit/65b5efd4290ebe3bb23e3071242fb1c4a6f5b521))
* **policy:** enhance policy handling with improved data structure and logging ([bbc58ed](https://github.com/aragon/app-backend/commit/bbc58ed7e46990bcdf94e9ae02ee28eaa24dd799))
* **policy:** enhance policy handling with new API and data structures ([6325111](https://github.com/aragon/app-backend/commit/63251115ab30e58904c77e8e01925e73b5778ec5))
* **policy:** implement policy handling for router and claimer plugins ([8be6f9a](https://github.com/aragon/app-backend/commit/8be6f9a38e0aac5e2f72af032bb4c38e2fe33cfa))
* **policy:** implement policy settings for router and claimer plugins ([c3e5b30](https://github.com/aragon/app-backend/commit/c3e5b30339bbcab0d7c577f7eb78ef0d83e642b6))
* **policy:** update policy handling to include subRouters and subClaimers ([157e65b](https://github.com/aragon/app-backend/commit/157e65bf405168f201f053706818dddc006bc7d1))
* promote development to staging ([#1121](https://github.com/aragon/app-backend/issues/1121)) ([9cedd3b](https://github.com/aragon/app-backend/commit/9cedd3b69cea4a49995efa1a1b863a13419f8d69)), closes [#1081](https://github.com/aragon/app-backend/issues/1081) [#1094](https://github.com/aragon/app-backend/issues/1094) [#1083](https://github.com/aragon/app-backend/issues/1083) [#1105](https://github.com/aragon/app-backend/issues/1105) [#1103](https://github.com/aragon/app-backend/issues/1103) [#1106](https://github.com/aragon/app-backend/issues/1106) [#1108](https://github.com/aragon/app-backend/issues/1108) [#1078](https://github.com/aragon/app-backend/issues/1078) [#1109](https://github.com/aragon/app-backend/issues/1109) [#1107](https://github.com/aragon/app-backend/issues/1107) [#1117](https://github.com/aragon/app-backend/issues/1117) [#1116](https://github.com/aragon/app-backend/issues/1116) [#1110](https://github.com/aragon/app-backend/issues/1110) [#1119](https://github.com/aragon/app-backend/issues/1119) [#1125](https://github.com/aragon/app-backend/issues/1125) [#1122](https://github.com/aragon/app-backend/issues/1122) [#1120](https://github.com/aragon/app-backend/issues/1120) [#BE-131](https://github.com/aragon/app-backend/issues/BE-131) [#1126](https://github.com/aragon/app-backend/issues/1126)
* **proposal:** add support for multiple DAO addresses in proposal filtering ([56b97f3](https://github.com/aragon/app-backend/commit/56b97f3b02c13f8b0829e0e0e37f57e6b5994e86))
* **rates:** add exponential backoff for failed CoinGecko fetches and filter spam tokens ([#1120](https://github.com/aragon/app-backend/issues/1120)) ([76310a8](https://github.com/aragon/app-backend/commit/76310a87fb516a6bcd0c204c61af265c6656685d))
* **rates:** add validators task to RatesService and update tests ([#1110](https://github.com/aragon/app-backend/issues/1110)) ([ea19023](https://github.com/aragon/app-backend/commit/ea1902390dc375a8090e020bc7df08a2e2844e8c))
* **runner:** add null check for app name before starting prometheus metrics collection ([51ac5c4](https://github.com/aragon/app-backend/commit/51ac5c456e85e45e1f7ec3adc7c046165f01588a))
* **runner:** format null check condition for app name ([a68e357](https://github.com/aragon/app-backend/commit/a68e35777cda749418e96251ae5cdc6b63a6b571))
* **spamFields:** implement CMS spam token synchronization and update token model ([#1078](https://github.com/aragon/app-backend/issues/1078)) ([474b34c](https://github.com/aragon/app-backend/commit/474b34cff4da05f10379fe754ae3b1bee40ad469))
* **spamTokens:** remove unnecessary CoinGecko token details from tests and logic ([b6784eb](https://github.com/aragon/app-backend/commit/b6784eb31fba6739c3565b5b7f0d0bcbf924889a))
* **staging:** subdaos & ipfs fallback & katana gauges  ([#1136](https://github.com/aragon/app-backend/issues/1136)) ([f7d87bc](https://github.com/aragon/app-backend/commit/f7d87bc564da3405bebb6f6ede4ccc705198ebfc)), closes [#1081](https://github.com/aragon/app-backend/issues/1081) [#1094](https://github.com/aragon/app-backend/issues/1094) [#1083](https://github.com/aragon/app-backend/issues/1083) [#1105](https://github.com/aragon/app-backend/issues/1105) [#1103](https://github.com/aragon/app-backend/issues/1103) [#1106](https://github.com/aragon/app-backend/issues/1106) [#1108](https://github.com/aragon/app-backend/issues/1108) [#1078](https://github.com/aragon/app-backend/issues/1078) [#1109](https://github.com/aragon/app-backend/issues/1109) [#1107](https://github.com/aragon/app-backend/issues/1107) [#1117](https://github.com/aragon/app-backend/issues/1117) [#1116](https://github.com/aragon/app-backend/issues/1116) [#1110](https://github.com/aragon/app-backend/issues/1110) [#1119](https://github.com/aragon/app-backend/issues/1119) [#1125](https://github.com/aragon/app-backend/issues/1125) [#1122](https://github.com/aragon/app-backend/issues/1122) [#1120](https://github.com/aragon/app-backend/issues/1120) [#BE-131](https://github.com/aragon/app-backend/issues/BE-131) [#1126](https://github.com/aragon/app-backend/issues/1126) [#BE-132](https://github.com/aragon/app-backend/issues/BE-132) [#1127](https://github.com/aragon/app-backend/issues/1127) [#BE-140](https://github.com/aragon/app-backend/issues/BE-140) [#1135](https://github.com/aragon/app-backend/issues/1135) [#1134](https://github.com/aragon/app-backend/issues/1134)
* **test:** fixed unit test and coverage ([8ac4efd](https://github.com/aragon/app-backend/commit/8ac4efd6ee9385b86e4371defa542257f86efa22))
* **tests:** add integration tests for permission handling between parent and sub DAOs ([566fb21](https://github.com/aragon/app-backend/commit/566fb2117a05ce28a4b3ac576fb44bbbbdb63bc4))
* **tests:** add tests for policy and plugin controllers with subDao handling ([fea8609](https://github.com/aragon/app-backend/commit/fea8609b1624276f158d030a59ca08c25169daa2))
* **tests:** add underscore for unsed vars ([ce599bf](https://github.com/aragon/app-backend/commit/ce599bf69bfb01059a283f4f8045fc9f03b37d9b))
* **tests:** add unit tests for dispatch simulation controller and log policy model ([989a7c1](https://github.com/aragon/app-backend/commit/989a7c156498cb67839e9d083d802172623b98f0))
* **tests:** enhance gauge metadata tests and add permission handling tests ([77f91e3](https://github.com/aragon/app-backend/commit/77f91e3e1cf130dbaf98f257e1c6a1184e38d8a0))
* **tests:** fix coverage check function threshold in package.json ([5fccebf](https://github.com/aragon/app-backend/commit/5fccebf1f1cc32d544567821203dcebc3758a667))
* **tests:** improve logDaoMetadata and metadataHandler tests for better readability and consistency ([50e0cb0](https://github.com/aragon/app-backend/commit/50e0cb0a5795adecf5b954ea4750be48140d8471))
* **tests:** increase timeout for ExecuteSelector integration tests ([7e72e7d](https://github.com/aragon/app-backend/commit/7e72e7d1c48edfec6a2e1d6dd40bef15df023ac9))
* **tests:** skip integration tests for permission handler for sub DAOs ([5610501](https://github.com/aragon/app-backend/commit/5610501fd63aee37ca3c73d08e3347bd60898ea7))
* **tests:** update asset and capital flow plugin tests for improved clarity and functionality ([ef237c9](https://github.com/aragon/app-backend/commit/ef237c94de9c772426bfa54168157cdd1fb728a2))
* **tests:** update ExecuteSelector integration test description formatting ([b0dda6d](https://github.com/aragon/app-backend/commit/b0dda6dd42c4c77223400aace8d98cd9d720b61c))
* **tests:** update plugin find stub to ignore unused arguments ([7a4a5dc](https://github.com/aragon/app-backend/commit/7a4a5dc5c473787830938a3dd0053aa8bd29ae4f))
* **tokenUtils:** simplify CoinGecko data handling in spam validation tests ([2fe9e42](https://github.com/aragon/app-backend/commit/2fe9e421233bc56bc924a0d169b9a57a1b711b0e))
* **tokenUtils:** use optional chaining for CoinGecko data validation ([071f00f](https://github.com/aragon/app-backend/commit/071f00f1fe9639c214f5d0897f4d1d31c4eb6722))
* **tool:** add FixDaoSubdaoRelationship tool to manage DAO relationships ([ede6688](https://github.com/aragon/app-backend/commit/ede668862dcfb18d38fab5a7406859b3506ce0be))
* **tool:** enhance FixDaoSubdaoRelationship tool to support multiple DAO sets ([bf31963](https://github.com/aragon/app-backend/commit/bf31963c0f8ed1dc3569c6ecc2ebc6eeaf5e380c))
* **transaction:** add 'onlyParent' filter option to pagination and transaction queries ([3b4581f](https://github.com/aragon/app-backend/commit/3b4581f423436aa6ce3eec4a919faaca5e9dea95))
* **transaction:** enhance pagination and filtering to support multiple DAO addresses ([d31f474](https://github.com/aragon/app-backend/commit/d31f4746a0582b4f3cfbe6c52e22b8d49fb88d88))
* **transaction:** filter out spam token transactions from API responses ([#1122](https://github.com/aragon/app-backend/issues/1122)) ([0c6f1fa](https://github.com/aragon/app-backend/commit/0c6f1fae80dfc61afe961782ac4f6ec7b148dcd6))
* **transactions:** add optional includeSpam query param ([#1137](https://github.com/aragon/app-backend/issues/1137)) ([c390469](https://github.com/aragon/app-backend/commit/c39046929eefcc8634149838b8dad1a372817afb))

## [0.23.1](https://github.com/aragon/app-backend/compare/v0.23.0...v0.23.1) (2026-02-11)


### Bug Fixes

* **config:** add DECODE_ACTION_BATCH_LIMIT to configuration and updat… ([#1138](https://github.com/aragon/app-backend/issues/1138)) ([c66f63f](https://github.com/aragon/app-backend/commit/c66f63fcf38399ff41902acd990916c32cf3df8a))

# [0.23.0](https://github.com/aragon/app-backend/compare/v0.22.0...v0.23.0) (2026-01-23)


### Bug Fixes

* add 'invalid JSON' error message to common error handling ([61688be](https://github.com/aragon/app-backend/commit/61688bed349b37a92c27ff7bc72250f3311cffef))
* add 'not valid JSON' error message to common error handling ([be5bfaa](https://github.com/aragon/app-backend/commit/be5bfaae5446e86ccb7a2012988bead2132efa16))
* add EnsValidator stub to RatesService index test ([28a7bba](https://github.com/aragon/app-backend/commit/28a7bba41b3a6e3786898838a4156779035cb159))
* **ens:** enhance ENS validation logic and add integration tests for expired ENS handling ([5fd1cfc](https://github.com/aragon/app-backend/commit/5fd1cfce2e6d70aed1a0282874f0faeaa3ffc720))
* **ens:** enhance ENS validation logic and add integration tests for expired ENS handling ([2eb1d73](https://github.com/aragon/app-backend/commit/2eb1d7311c8b63db2d3a350dfb732caa8d75ff8b))
* **ens:** update test descriptions and adjust coverage check for accuracy ([4358219](https://github.com/aragon/app-backend/commit/4358219a10bb9f76f233c994aa65b07840a1af19))
* **package:** package.json ([956f3f9](https://github.com/aragon/app-backend/commit/956f3f9a424cf2ee163ba86023ce5945f17abad0))
* restore caret (^) version ranges for consistency ([3d8e29d](https://github.com/aragon/app-backend/commit/3d8e29dbcaef9ff97cc6463e7631b03585da7a7a))


### Features

* add EnsValidator for managing ENS updates and expirations ([59d1e6c](https://github.com/aragon/app-backend/commit/59d1e6c75fe21f806b2c3eafe8599d145afea6eb))
* **asset:** add includeSpam filter option and update related tests ([1a8c194](https://github.com/aragon/app-backend/commit/1a8c194c73494e002192ee51380204e2db0555a0))
* **conflict:** fix conflict on the rate service ([5455a84](https://github.com/aragon/app-backend/commit/5455a840957c8681f47066b3d38dc70ab01933e7))
* **contract:** implement decodeActionBatch for batch action decoding and add related tests ([53b8166](https://github.com/aragon/app-backend/commit/53b81665cb0ba5c70ede8422b2e49d97279f8f74))
* **contract:** increase decode limit from 20 to 30 ([aa0d6b7](https://github.com/aragon/app-backend/commit/aa0d6b7c71d9f48e037d9f89c884a092c95d3f52))
* **decoder:** enhance decoding tests with additional edge cases and error handling ([96fedc7](https://github.com/aragon/app-backend/commit/96fedc700d3b95768872818c536d50191f45a8ac))
* **decoder:** implement DecoderLight for batch action decoding and add related tests ([d9e0078](https://github.com/aragon/app-backend/commit/d9e0078a21e31cce4a886aab2d09ce8d16947d25))
* **decoderLight:** update address handling and fix contractDecoderLight queue tests ([ae983c3](https://github.com/aragon/app-backend/commit/ae983c31b9a3048fa8f655409614f2cb06920e32))
* **dependencies:** update package versions for improved stability and features ([c4a6e04](https://github.com/aragon/app-backend/commit/c4a6e042b097a28aef323cc64b3f8c6c26a7bcf6))
* **gauge:** add getGaugeVotes method and update metrics handling ([b7edeaf](https://github.com/aragon/app-backend/commit/b7edeaf5d4fb8554fd789d3f365efcb61c8069ae))
* **governance:** add split and merge event handling in VeGovernance ([611666e](https://github.com/aragon/app-backend/commit/611666eaf375d43c3a9d34127826a606c3b6dade))
* **governance:** remove redundant comments ([ccf0e0f](https://github.com/aragon/app-backend/commit/ccf0e0f7a7430e1e9eb284f05f666f55e1850085))
* **governance:** restructure lockWithdraw update for clarity and completeness ([3124ba5](https://github.com/aragon/app-backend/commit/3124ba504aa9a0d0fd0de616b1417ad8012c0e51))
* **index:** enhance plugin processing for gauge interface type when token is not found ([75c0aa7](https://github.com/aragon/app-backend/commit/75c0aa7656e21b6026a59a9c0dbcb2352e01c11d))
* **index:** format-fix ([6707ed9](https://github.com/aragon/app-backend/commit/6707ed9e24a5b5dd4f9f8087552cf59d185d5274))
* **lib:** improve code formatting and add test for veLock lock issue ([af3d1ff](https://github.com/aragon/app-backend/commit/af3d1ff37a03ea4f0f6d0aa6a655555d015f4a4f))
* **logTokenVoting:** runEscrowCrawler and refactor gauge processing to include token retrieval ([b8b69a1](https://github.com/aragon/app-backend/commit/b8b69a13dddd1867b45df19e16f04c9f3a2e82dc))
* **logTokenVoting:** streamline runEscrowCrawler logic and add warnings for missing parameters ([631799d](https://github.com/aragon/app-backend/commit/631799dc0c8e781fd721ed61bf784084e12669e9))
* **logTokenVoting:** use optional chaining for escrowAddress check in runEscrowCrawler ([27e30e3](https://github.com/aragon/app-backend/commit/27e30e3861e00669a8569bb2381060748e73fd9d))
* **migration:** rmDuplicateAssetsPeaq migration + implementation code ([9db3ef3](https://github.com/aragon/app-backend/commit/9db3ef36c86872be5c6e9d6aa1cab0e2755bca38))
* **migration:** rmDuplicateAssetsPeaq migration + implementation code ([4f1d30e](https://github.com/aragon/app-backend/commit/4f1d30e6bce891049898f3bbac4ae4bc2e660de4))
* **migration:** rmDuplicateAssetsPeaq migration + implementation code ([ed5716b](https://github.com/aragon/app-backend/commit/ed5716b5999bc34bdb76a6f2eb69102042cd6281))
* **migration:** rmDuplicateAssetsPeaq migration + implementation code ([5ab9285](https://github.com/aragon/app-backend/commit/5ab9285d26c18478327909a336a54544df6eb1ec))
* **proxyToken:** improve token creation tests and handle spam tokens ([ff8275b](https://github.com/aragon/app-backend/commit/ff8275b823061e5260ec7f38aa89c3c40aff82fe))
* **rates:** implement scam token refresh mechanism and scoring system ([5ac4007](https://github.com/aragon/app-backend/commit/5ac4007febf65c4f4166dbf90584987296f5fcdc))
* **refreshSpamTokens:** adjust spamScore values in test cases for accuracy ([b066373](https://github.com/aragon/app-backend/commit/b066373d7cf591a2650114c63a63dd52f5b2bb57))
* **refreshSpamTokens:** include default spamScore in update assertions ([4469b92](https://github.com/aragon/app-backend/commit/4469b92a1209a1230e053665bc21fa904b50c5ab))
* **refreshSpamTokens:** update spam detection stubs to return spamScore and isSpam ([5ca4d0c](https://github.com/aragon/app-backend/commit/5ca4d0ca7303850fcbeeb3a544498a3173f3c55f))
* regenerate yarn.lock for Node 22.18.0 ([79c1b5e](https://github.com/aragon/app-backend/commit/79c1b5e73a3f57273ee29de05cb65491f7f26eb5))
* **spamFields:** enhance logo filtering by normalizing input and expanding risk keyword detection ([b7b1474](https://github.com/aragon/app-backend/commit/b7b1474f6749d8b3e8690556bf23e8e3c11eb3d6))
* **spamFields:** enhance logo filtering by normalizing input and expanding risk keyword detection ([c472028](https://github.com/aragon/app-backend/commit/c472028835168dab4b6db95cb3f592d4992b19cd))
* **spamFields:** enhance logo filtering logic to include Covalent logo URLs ([74adaee](https://github.com/aragon/app-backend/commit/74adaeed45565b3d92a031ad8a7edfaf6e52d9b5))
* **spamFields:** integrate CoinGecko data for enhanced spam detection and token updates ([828ca0b](https://github.com/aragon/app-backend/commit/828ca0b0e7391ce206e3a40f3099a64c9aa6ac9f))
* **spamFields:** refine logo filtering to exclude spam tokens ([cbf7e0c](https://github.com/aragon/app-backend/commit/cbf7e0ca5c78e185d7d0989d5b08b0748de0aaf9))
* **spamFields:** streamline token update logic with CoinGecko data handling ([5c4c465](https://github.com/aragon/app-backend/commit/5c4c46594213c29b465d4d75be0ccfc89776b000))
* **spamFields:** update regex for red flags to support Unicode characters ([bc41144](https://github.com/aragon/app-backend/commit/bc4114400b95e578576bbb3a9a524d72ea66e792))
* **spamFields:** update spam detection logic to utilize CoinGecko data and refine test cases ([673b334](https://github.com/aragon/app-backend/commit/673b334bdc89d292764338cd6a48ea16eda95e54))
* **spamFields:** update token creation to use collection.insertOne for spam field tests ([aac57d5](https://github.com/aragon/app-backend/commit/aac57d55a4cba58523653c747eaccf4c651f4a83))
* **spam:** implement spam detection fields and migration for tokens ([9a63ce7](https://github.com/aragon/app-backend/commit/9a63ce7ac23f18dc5a5072d68b4e468f18c9f4bc))
* **spam:** simplify addSpamFieldsToToken migration ([fb16e62](https://github.com/aragon/app-backend/commit/fb16e62fdb1c79b7114a2e0b7c67573cd11a67a3))
* **spamTokenHandling:** add integration tests for spam token handling logic ([2c30b55](https://github.com/aragon/app-backend/commit/2c30b5503edb88018faf7b0eba2a98376b29c1e0))
* **token:** add tokenInfo queue handling and related tests ([b66926f](https://github.com/aragon/app-backend/commit/b66926f7cde6122a0026b2acdbc074db37c344b7))
* **token:** enhance tokenInfo queue processing and add result validation in tests ([a59dce0](https://github.com/aragon/app-backend/commit/a59dce03ffabc5d9cf63fbab35e30b75ba6cddc6))
* **tokenUtils:** enhance spam detection to include spamScore in token updates ([5e1dd88](https://github.com/aragon/app-backend/commit/5e1dd88f81141d0e61c81d9b0c6d81ea7c4e17fe))
* **tokenUtils:** enhance token syncability checks for spam tokens ([13f158d](https://github.com/aragon/app-backend/commit/13f158dab7393a9f4f8a5840d84c05a77a1318fe))
* **tokenUtils:** refactor spam detection to return spamScore and isSpam ([56d6643](https://github.com/aragon/app-backend/commit/56d6643dd3e4cb193697e9775fc09653d35526fa))
* **tokenUtils:** refactor spam detection to return spamScore and isSpam ([c543853](https://github.com/aragon/app-backend/commit/c543853a253294dc74b51fa1e9794d1d690bb827))

# [0.22.0](https://github.com/aragon/app-backend/compare/v0.21.1...v0.22.0) (2025-12-28)


### Bug Fixes

* add NatspecTags interface for proper TypeScript typing with dot notation ([f0883f4](https://github.com/aragon/app-backend/commit/f0883f4cb2390a6708df1070026801ab73f01cfb))
* adjust test coverage threshold for functions in package.json ([b1b2fb5](https://github.com/aragon/app-backend/commit/b1b2fb577c4eb2d3cee54bdaa17824d6802a57bc))
* **copyIndexerConfigToTransfer:** format logger messages for better readability ([f76cc15](https://github.com/aragon/app-backend/commit/f76cc1596f5a4290681b2e4e2119bde33355df1d))
* **crawler:** add handling for state-sync transaction errors and improve retry logic for rate limits ([7bf70e2](https://github.com/aragon/app-backend/commit/7bf70e2f14f4669a40257309c67d75a50c9dd1d6))
* disable useLiteralKeys rule to preserve TypeScript compatibility ([859dfde](https://github.com/aragon/app-backend/commit/859dfde089fa4bd04bb7b626188ace0ee8c93b25))
* extract common functionality to _fetchMetadata ([cb119ac](https://github.com/aragon/app-backend/commit/cb119aceace0146caba25727bbeb9eb2fc973a5b))
* restore console error messages in create-migration CLI script ([71a545d](https://github.com/aragon/app-backend/commit/71a545d79dbea177627fd94ae79104eb99463b93))
* restore console statements in CLI scripts with biome-ignore ([bca9a6a](https://github.com/aragon/app-backend/commit/bca9a6ac8bad1d63235080cf7d1379059f4ba76f))


### Features

* **coinGecko:** add coingecko_coin_id to token price data tests ([5a180eb](https://github.com/aragon/app-backend/commit/5a180eb055af3ad63ea64b3e530f97fa8b3c7f14))
* **coinGecko:** add coingeckoCoinId and marketCapUsd to token price data handling ([460441e](https://github.com/aragon/app-backend/commit/460441e89292a8279b1ee1e0a9422f26ad7163bd))
* **coinGecko:** add DEAD_TOKEN_VOLUME_THRESHOLD configuration option ([a46d69e](https://github.com/aragon/app-backend/commit/a46d69e21fdf9bfdf5bf1d948e415cf58d7e355d))
* **coinGecko:** add DEAD_TOKEN_VOLUME_THRESHOLD configuration option ([d6b2bfc](https://github.com/aragon/app-backend/commit/d6b2bfc09407adfc2cc9eae366c40f81572d4dce))
* **coinGecko:** adjust dead token threshold from 100 to 10 ([ca83eac](https://github.com/aragon/app-backend/commit/ca83eac21e1b0bc2090b5e5afd89cc8b0d24c9c9))
* **coinGecko:** checking total volume in 24 to detect dead tokens ([63df92c](https://github.com/aragon/app-backend/commit/63df92ce2229537c5d40cb2f8da6ce0879d51d21))
* **coinGecko:** remove coingecko_coin_id and marketCapUsd from token data structures ([d89c82b](https://github.com/aragon/app-backend/commit/d89c82bd9d43fcf70d5ae521cb7eface239bc7fe))
* **coinGecko:** remove coingecko_coin_id and marketCapUsd from token interfaces ([46a1cd7](https://github.com/aragon/app-backend/commit/46a1cd73e0b5c0fa289163f99a934c18cbf15679))
* **coinGecko:** remove coingeckoCoinId and marketCapUsd from token data handling ([77759f7](https://github.com/aragon/app-backend/commit/77759f79fe0bc893f5a226f309fb95c9434b6ca1))
* **coinGecko:** remove dead token detection comment from _parseToken function ([853a539](https://github.com/aragon/app-backend/commit/853a53903482e34dfdc9b0b675b37f88a457a647))
* **coinGecko:** update image_url to default to an empty string ([de9f318](https://github.com/aragon/app-backend/commit/de9f3180545588632245e08629e6049d6e68d4de))
* **configIndexer:** add TransferListLogService type and clean up unused types ([f462f0d](https://github.com/aragon/app-backend/commit/f462f0d77b897d030096b6430f713b07b913ebf9))
* **crawler:** enhance error handling and response processing in batch requests ([5d530a4](https://github.com/aragon/app-backend/commit/5d530a4187349be7979dbeee2446c48e0bd8ac08))
* **evmExplorer:** clean up imports in evmExplorerClient and web3Provider tests ([2540185](https://github.com/aragon/app-backend/commit/25401854815b297b8014bdbf4b237314b66e3b46))
* **evmExplorer:** remove BlockScout references and related tests ([5ae4ced](https://github.com/aragon/app-backend/commit/5ae4ced979d14272b7d5002fef1504775eb67930))
* **evmExplorer:** remove BlockScout references and replace with ProxyWeb3Provider ([f34a0c9](https://github.com/aragon/app-backend/commit/f34a0c9581916147b36b3b1edebdba7db1a5513c))
* **evmExplorer:** remove BlockScout references from web3Provider ([c902802](https://github.com/aragon/app-backend/commit/c9028028ca36e5dde157cb46b43ff8a9b2f1e96b))
* **evmExplorer:** remove BlockScout references from web3Provider ([4ddf81e](https://github.com/aragon/app-backend/commit/4ddf81e94ebeadbfed863b803a0bda22e4a71f0e))
* implement gauge-voter actions decoding ([98a052c](https://github.com/aragon/app-backend/commit/98a052c361a330b4868b9cf6d27019a80b67afab))
* **indexer:** add support for transfer log services and enhance related type guards ([54a7577](https://github.com/aragon/app-backend/commit/54a757766c43b3198a67a6cfdf73879dcbebc8cf))
* **migration:** implement copyIndexerConfigToTransfer migration with logging and error handling ([bc211cd](https://github.com/aragon/app-backend/commit/bc211cdde475c14777cb4807586aae77092f7145))
* **provider:** enhance JsonRpcProvider with logging for invalid JSON responses ([89313d2](https://github.com/aragon/app-backend/commit/89313d204da09ce611b223627cabdf158312863c))
* **web3Provider:** remove unused import of evmExplorerClient from tests ([3468bbe](https://github.com/aragon/app-backend/commit/3468bbebab534dd9095dd00b72ead479ab01f383))
* **web3Provider:** update tests to use evmExplorerClient and enhance fallbackCall stubs ([e1d74eb](https://github.com/aragon/app-backend/commit/e1d74ebecd0d767d94aa17f94edd32c4b1173446))
* **web3Provider:** update tests to use fallbackCall and add new cases for source code handling ([5367dc2](https://github.com/aragon/app-backend/commit/5367dc2d633bbfe037da40f6068ab4890485671e))

## [0.21.1](https://github.com/aragon/app-backend/compare/v0.21.0...v0.21.1) (2025-12-13)


### Bug Fixes

* **crawler:** handle unknown crawler errors and remove unused Covalent config ([abe8015](https://github.com/aragon/app-backend/commit/abe8015d8fb938b0645dfef5749cafcff6340137))

# [0.21.0](https://github.com/aragon/app-backend/compare/v0.20.0...v0.21.0) (2025-12-12)


### Features

* **common:** add 'retry' to error messages for better clarity ([be9e445](https://github.com/aragon/app-backend/commit/be9e4453896e0727257a833719207c5132d22f5b))

# [0.20.0](https://github.com/aragon/app-backend/compare/v0.19.0...v0.20.0) (2025-12-11)


### Bug Fixes

* **conflict:** proxy provider ([99182ed](https://github.com/aragon/app-backend/commit/99182ed081b35d0b77ed349329379633883a5da9))


### Features

* add IWeb3TokenBalance type import to utils ([760c0ba](https://github.com/aragon/app-backend/commit/760c0ba8f01f2d3d29be248d15ce002f9ef7b620))
* **coingecko:** implement CoinGecko API integration for token retrieval ([e6dd25b](https://github.com/aragon/app-backend/commit/e6dd25b68da8c5468646195ed2c37f462418b0c3))
* **coingecko:** implement CoinGecko API integration for token retrieval ([673796a](https://github.com/aragon/app-backend/commit/673796a131a9f6178eb416021f89f349cae7d18f))
* **coingecko:** update token model to use optional holders field and refactor related API calls ([be21c69](https://github.com/aragon/app-backend/commit/be21c69a49ce6d7c85ef9aae26cfa9c65da4ff2e))
* **coingecko:** update token model to use optional holders field and refactor related API calls ([392bc0b](https://github.com/aragon/app-backend/commit/392bc0bd19641147da22f2c0ed63d23df6c636a0))
* **common:** add additional error messages for request timeouts ([55e2f51](https://github.com/aragon/app-backend/commit/55e2f51a59f45b580152b7e9160f7d7cb4c7923d))
* **dependencies:** update package versions for improved stability and features ([5e8527e](https://github.com/aragon/app-backend/commit/5e8527e6ed7eb9765f838389f044417c7704e1de))
* **evmExplorer:** add block number retrieval for contract creation transactions ([1414ee5](https://github.com/aragon/app-backend/commit/1414ee5779f3506dccd5a880a1401cdf8d851761))
* **provider:** enhance DRPC support and update provider handling in tests ([05288a4](https://github.com/aragon/app-backend/commit/05288a4b336b8fb7002263e05e25221481d9b16b))
* **provider:** migrate to DRPC ([1265a56](https://github.com/aragon/app-backend/commit/1265a566c3e10bff087c64886221c079ffa97047))
* **provider:** migrate to DRPC ([417c5fd](https://github.com/aragon/app-backend/commit/417c5fd258a0fb3119a496d34503f8490edeb6d6))
* **routescan:** implement RoutescanProvider for token balances and contract details ([439069b](https://github.com/aragon/app-backend/commit/439069bae65017288b5bbc10b5e57de7cef9cbfa))
* **tests:** add CoinGecko helper tests and integrate token balance enrichment ([cd224b9](https://github.com/aragon/app-backend/commit/cd224b951ad6e8a242997b09ba150a252442b788))
* **tests:** refactor ChilizProvider tests and add CoinGecko integration tests ([49ea070](https://github.com/aragon/app-backend/commit/49ea070ef8593c36acb33789904a6324f1fad0fb))
* **tests:** refactor ChilizProvider tests and add CoinGecko integration tests ([4fcca4b](https://github.com/aragon/app-backend/commit/4fcca4b1ccf8b1b16148e80d70ed3b8fa115d019))
* **tests:** skip integration tests for Token module ([12fef54](https://github.com/aragon/app-backend/commit/12fef54486f8e85ecbd34be8e17622c0b5340a93))
* **tests:** skip integration tests for Token module ([641e70f](https://github.com/aragon/app-backend/commit/641e70ff5904d49395c81d1b1a3c19858571c05b))

# [0.19.0](https://github.com/aragon/app-backend/compare/v0.18.0...v0.19.0) (2025-12-04)


### Features

* **evmExplorerClient:** implement fetchTokenInfo method for retrieving token details ([670b7dd](https://github.com/aragon/app-backend/commit/670b7dda71c98bdf28bf5b897dd5442319217ede))
* **katana-provider:** implement getTokenBalances method for KatanaProvider ([f963e13](https://github.com/aragon/app-backend/commit/f963e133890ea3bc746e15decf63d457ff74ed4b))
* **katana:** add Katana mainnet support and update token balance parsing ([42d8143](https://github.com/aragon/app-backend/commit/42d814399db80881439ebd5d51041c3a996e954c))
* **logging:** implement logic to skip external logging for transient MongoDB WriteConflict errors ([216e34f](https://github.com/aragon/app-backend/commit/216e34f919f02515e782a4a578c189aa45fedd99))
* **logging:** update transient error handling to skip logging for LockTimeout and NoSuchTransaction ([da265d9](https://github.com/aragon/app-backend/commit/da265d9f05d23a61c47df884d3a30935bf2db9af))
* **metrics:** refactor plugin metrics creation logic and error handling ([bc376ba](https://github.com/aragon/app-backend/commit/bc376ba778517d38eb32fe6d36b30e9698391266))
* **tests:** update daoId values in tests with right format ([cb69dab](https://github.com/aragon/app-backend/commit/cb69dab7ec6d54baf3f3bfb76da3473e47709f78))
* **tests:** update daoId values in tests with right format ([e3a8a32](https://github.com/aragon/app-backend/commit/e3a8a32f768623871f0a1daa502860a77855938b))
* **validation:** enhance daoId validation and improve error handling for WriteConflict ([530de77](https://github.com/aragon/app-backend/commit/530de77d2a3ac401fe07e02ae45ad268750eb7b2))

# [0.18.0](https://github.com/aragon/app-backend/compare/v0.17.0...v0.18.0) (2025-11-21)


### Bug Fixes

* **crawler:** add comprehensive unit tests for adaptive batch size and error handling modules ([b10b7d3](https://github.com/aragon/app-backend/commit/b10b7d38d3ce9f813d39ed5d77afa00572f35dec))
* lint, formatter ([83f4ea4](https://github.com/aragon/app-backend/commit/83f4ea4a1debd37d7b8db205bb11945f213b1784))
* lint, formatter ([570012a](https://github.com/aragon/app-backend/commit/570012a28d87e62bd3c11b8cb1c07cf97285de31))
* **logCrawler:** improve progress tracking by correctly determining highest block processed ([ce8e780](https://github.com/aragon/app-backend/commit/ce8e78007c7518f75e2efc30fe4828ff85b4cb03))
* **logCrawler:** merged development ([2c1c06f](https://github.com/aragon/app-backend/commit/2c1c06fb23af11108eda0c5b07c9fc4037991939))
* **logCrawler:** merged development ([ef02abb](https://github.com/aragon/app-backend/commit/ef02abbaf180e357688178b1dfdb92b6a7cd16ef))


### Features

* **aragon-transfers:** implement AragonTransfers service with TransferIndexer integration ([63f93d2](https://github.com/aragon/app-backend/commit/63f93d2d1e1eae54f890cf0d16239693305bffa1))
* **batch:** enhance response handling and adaptive batch size configuration ([b013260](https://github.com/aragon/app-backend/commit/b013260b8c010ecd5ec081ca625fcdb63e9aa867))
* **config:** add KATANA_MAINNET configuration and update related enums ([ebddfb2](https://github.com/aragon/app-backend/commit/ebddfb20c3845f486a1987573cbe6ed11563c31c))
* **crawler:** disable crawling when skipLogProcessing is enabled ([6bd649d](https://github.com/aragon/app-backend/commit/6bd649d0e6f9e615880140625b010766fd0285c5))
* **crawler:** enhance crawler by adjusting batch size for pooling ([5cd88a6](https://github.com/aragon/app-backend/commit/5cd88a6202d7f2f08b2755972df324d6bff5e276))
* **crawler:** optimize log processing by removing unused variable and adjusting block range setting ([921da80](https://github.com/aragon/app-backend/commit/921da8029b363d9cc341ea36d83590342e64bd26))
* **deployment:** add service-aragon-transfers to deployment and health check scripts ([34ba6f6](https://github.com/aragon/app-backend/commit/34ba6f65bfdf0827ab20eda0b2f01ae88522c07a))
* **gauge:** add gauge governance and metrics handling, update related interfaces and tests ([a19513a](https://github.com/aragon/app-backend/commit/a19513a0fd053e49cd454c831d732d9740b1528c))
* **governance:** optimize plugin metrics handling with entity ID for atomic upsert ([aac56d7](https://github.com/aragon/app-backend/commit/aac56d700b40492eebe4962e0f6d0d78a777d9e1))
* **governance:** refactor plugin metrics handling with atomic upsert and error logging ([870258b](https://github.com/aragon/app-backend/commit/870258b656c7ed3112e68a055aa5341eb7defd94))
* **index:** add logic to stop intervals before starting new ones ([d5b149a](https://github.com/aragon/app-backend/commit/d5b149ab32164a076b279a59eb805c4364cf8610))
* **index:** ensure metrics collection starts after stopping existing intervals ([6a86a8d](https://github.com/aragon/app-backend/commit/6a86a8d616cff1d2bd1e14978939cc45f30727cd))
* **indexer:** implement TransferIndexer for handling transfer logs and update pooling logic ([dbfed9f](https://github.com/aragon/app-backend/commit/dbfed9f5fe47349e9660a9c46c0e2c7b41097df3))
* **logTokenVoting:** update import path for BlockchainLogCrawler module ([805f25b](https://github.com/aragon/app-backend/commit/805f25b230734c06a6b764ba0041ae831735dc36))
* **log:** update highest block number tracking in log processing ([08bcd2d](https://github.com/aragon/app-backend/commit/08bcd2d064086e88ce5dad3d7b987c3f2a015fe8))
* **metrics:** implement Prometheus metrics collection and management ([f12b3cd](https://github.com/aragon/app-backend/commit/f12b3cdddc8e471aa748599dd66bced29caab2d6))
* **metrics:** remove expiration from createdAt index in Metrics model ([4bcfe3a](https://github.com/aragon/app-backend/commit/4bcfe3acc46418deaf9d3353ac720194ad0d521b))
* **migration:** add ARAGON_MIGRATION service name to MigrationService ([e4a9873](https://github.com/aragon/app-backend/commit/e4a9873b39933965bee9eabb56fc05bc8490ed1d))
* **pooling:** add check for empty daoAddressesSet before processing transfers ([b0c7e85](https://github.com/aragon/app-backend/commit/b0c7e85715ec63f50499df73af5a9148cba1fe3f))
* **pooling:** update filterLogs to include transfer logs and adjust network instance naming ([b0e0d02](https://github.com/aragon/app-backend/commit/b0e0d02d1fd21e7577b269bf63c44515c15f0067))
* **prometheus:** update metrics prefixing to use labels instead of sanitized service name ([0688fd1](https://github.com/aragon/app-backend/commit/0688fd1ea143d13a00deea917d5c009fa4ab0f8b))
* **proposal:** add hasSimulation field to check simulation URL and status ([46d5691](https://github.com/aragon/app-backend/commit/46d5691d0cb5aa143ade4e9302bfb82e2d51e294))
* **proposal:** update parsedEvent logging to include event arguments ([ab83662](https://github.com/aragon/app-backend/commit/ab836625d5a8847db79a8afa38263c5842188628))
* refactor BlockchainLogCrawler to improve module organization ([647fd35](https://github.com/aragon/app-backend/commit/647fd351e6a78ccb4024be33d7bf1c9fddbb1fb1))
* refactor imports from UnitDepUtils to LibUtils for consistency ([75db523](https://github.com/aragon/app-backend/commit/75db52352365dde91e2a341ea79a349baa5048ca))
* **simulation:** enhance simulation tests with DbOperations updateDocument stubs ([4ebe23c](https://github.com/aragon/app-backend/commit/4ebe23caceeefd6d9fa2c102f9668d539e8e79ae))
* **tests:** add test case for updating spp proposal with external body result ([b91b855](https://github.com/aragon/app-backend/commit/b91b855b6a0499c2f6480fbe90d9ff06a0d01672))
* **tests:** add test case for updating spp proposal with external body result ([4e2e9f8](https://github.com/aragon/app-backend/commit/4e2e9f888a25e506dc7627afbc091be6c8f0ef1f))
* **tests:** clean up test files by removing unused mock variables and comments ([218d6f6](https://github.com/aragon/app-backend/commit/218d6f61a26f6835ba0402139209e833a94120ba))
* **tests:** clean up test files by removing unused mock variables and comments ([adea132](https://github.com/aragon/app-backend/commit/adea13226e8b728bfe88826587fa4640b78841a0))
* **tests:** enhance test coverage by adding error handling scenarios and updating module imports ([bcb1271](https://github.com/aragon/app-backend/commit/bcb12711a89281ec41e03e3d74312476d5e1e042))
* **tests:** fix syntax in token.spec.ts and enable crawler issue test ([4640481](https://github.com/aragon/app-backend/commit/4640481e622220abd7a6a382e01bae08571f2fe7))
* **tests:** format log processing tests for improved readability ([c7ae9c5](https://github.com/aragon/app-backend/commit/c7ae9c572d4e1298d36ba151e072f1756c5cdb68))
* **tests:** update import path for BlockchainLogCrawler and improve comments for clarity ([ba5529b](https://github.com/aragon/app-backend/commit/ba5529b03a4460293bc8038f40a656496fbd0651))
* **vote:** add pluginAddress field to vote object ([42e02f6](https://github.com/aragon/app-backend/commit/42e02f6a5e6a5dfdd2a05caf8d70d46791d07675))

# [0.17.0](https://github.com/aragon/app-backend/compare/v0.16.1...v0.17.0) (2025-11-07)


### Bug Fixes

* address AI comments ([2366f3f](https://github.com/aragon/app-backend/commit/2366f3f4247046da6c6999cbc92f5b6f5a6e43a3))
* **gauge:** add missing newlines at end of gaugeGovernance.spec.ts and gaugeMetrics.spec.ts ([4b2d97b](https://github.com/aragon/app-backend/commit/4b2d97bfb4c7578ddffb363519c2e56e2cf74496))
* **pluginHandler:** correct isBody assignment for gauge interface type ([d167b57](https://github.com/aragon/app-backend/commit/d167b57350e0e23c5581e7faa8a9138d427864e3))
* registerGauge action decoder ([f0a638e](https://github.com/aragon/app-backend/commit/f0a638eec3b3ece45a3b08e98a802e6f160e7460))
* **tenderly:** handle optional chaining for share_url in simulation response ([4fb4d65](https://github.com/aragon/app-backend/commit/4fb4d65ed9202441277502ae14a26ea63cb9b914))
* **tokenMint:** fix token mint action parsing and fix unit-dep lib imports ([b145dcb](https://github.com/aragon/app-backend/commit/b145dcbc8a4eb58a5bef3b8e3322aabc06096b53))
* unit tests ([3bb027b](https://github.com/aragon/app-backend/commit/3bb027bd74e04bc14606dab93a60b6aa3df877bb))


### Features

* add registerGauge action decoding ([13fa320](https://github.com/aragon/app-backend/commit/13fa320c78283581cd4751e48bc10d928890df3c))
* **APP-311:** extend gauges API to support returning all gauges or by status ([174b05e](https://github.com/aragon/app-backend/commit/174b05eef32c98c9e874b11f6488b6a957805f1d))
* **campaignReward:** implement getUserCampaignReward functionality and tests ([775bd1a](https://github.com/aragon/app-backend/commit/775bd1a0c0966a3078274605d921cc88717400de))
* **configIndexer:** revert transfer event on configIndexer ([7e3206d](https://github.com/aragon/app-backend/commit/7e3206dccdeb4318e8f9a39c68030576c7545dc9))
* **dao:** remove default parameters in pagination methods for clarity ([4b4a153](https://github.com/aragon/app-backend/commit/4b4a1533e52bf09e23261c06fce1193bea65e0de))
* **daoTransactions:** adjust crawler logic to exclude native transfers for zkSync mainnet ([b2df15a](https://github.com/aragon/app-backend/commit/b2df15a860a80cffc07c942818daece2bf50b36d))
* **dependencies:** update @sentry/node, koa,mongoose, and related types ([cbf6174](https://github.com/aragon/app-backend/commit/cbf617436a82d4d92589879c1e85f5ca17e740ec))
* **exitQueue:** add ExitFeePercentAdjusted event and related functionality in ExitQueue ([7e0807a](https://github.com/aragon/app-backend/commit/7e0807afd9eb611a5dfd4a7502227409b5d69010))
* **gauge:** add gauge event handlers and update token transfer references ([13be691](https://github.com/aragon/app-backend/commit/13be691bb14c51f67db6221b3fec0690b7c9a4b8))
* **gauge:** add pluginAddress to gauge and voteGauge entities for enhanced tracking ([744e0e6](https://github.com/aragon/app-backend/commit/744e0e6c508e0e958d4a251ed4e24d1e2b02fbc9))
* **gauge:** add pluginAddress to gauge and voteGauge entities for enhanced tracking ([61f5757](https://github.com/aragon/app-backend/commit/61f57579db5d48f8e7162f7af257305fda278c1a))
* **gauge:** add pluginAddress to gauge and voteGauge entities for enhanced tracking ([8380df2](https://github.com/aragon/app-backend/commit/8380df27bf945867c0d5e359e3ce6b7dc534c0dc))
* **gauge:** add pluginAddress to gauge-related queries and metrics ([a92be60](https://github.com/aragon/app-backend/commit/a92be60f85a2f8be91c4f4628c16d4a39ed1c94a))
* **gauge:** add pluginAddress to IAggGaugeMetricsParams and update gaugeMetrics logic ([d04e400](https://github.com/aragon/app-backend/commit/d04e400d733e784328a7dab9220a11fdb9f6407c))
* **gauge:** add tests for gauge epoch metrics retrieval and handle missing parameters ([ef2cac1](https://github.com/aragon/app-backend/commit/ef2cac1b83d9e7cae3af5cc3a6a448556ca5a54c))
* **gauge:** add tests for gauge epoch metrics retrieval and handle missing parameters ([6027b0d](https://github.com/aragon/app-backend/commit/6027b0d124dfa0a791a44724824a96357e7645b7))
* **gauge:** add voting power management and settings for gauges ([6a1b616](https://github.com/aragon/app-backend/commit/6a1b616c99bf9f97d61fbea6248f23d3c5c80ef4))
* **gauge:** add voting power management and settings for gauges ([cc7c0db](https://github.com/aragon/app-backend/commit/cc7c0db00c25f35e7418f2a02f63dd628e1d2fff))
* **gauge:** add voting power management and settings for gauges ([6ce5043](https://github.com/aragon/app-backend/commit/6ce5043ea218d423292856b24ee26f3bd18def3d))
* **gauge:** enhance gauge metrics retrieval and pagination logic ([ca92348](https://github.com/aragon/app-backend/commit/ca923483ec3e341a9093b85f1f2418f657065fba))
* **gauge:** enhance gauge metrics retrieval and pagination logic ([c593877](https://github.com/aragon/app-backend/commit/c5938777ebda39ea2fe6aa27e1278e6acc34ad0c))
* **gauge:** enhance gauge voting power metrics and update test cases ([d1780eb](https://github.com/aragon/app-backend/commit/d1780ebc8b6cb71db84a517e9d14072f7c4d1047))
* **gauge:** enhance gauge voting tests and update metrics retrieval logic ([18ecafe](https://github.com/aragon/app-backend/commit/18ecafe5dd55b41a6db42d0bf28be012d35b1810))
* **gauge:** enhance gauge voting tests and update metrics retrieval logic ([f4a1392](https://github.com/aragon/app-backend/commit/f4a1392127ddd6a1c77c3d3e2eaf264d44265f7f))
* **gauge:** implement gauge event handlers and model ([edd6f71](https://github.com/aragon/app-backend/commit/edd6f71f7b23e0715ff25ad228e87aa6a2f1d44a))
* **gauge:** implement gauge event handlers and model ([9cb8942](https://github.com/aragon/app-backend/commit/9cb89427aa51a5d81e4cd38f3ed2954ffef5e098))
* **gauge:** implement gauge event handlers and model ([809b277](https://github.com/aragon/app-backend/commit/809b2772ff65c535de1075e593006205e2cf06fa))
* **gauge:** implement Gauge governance and metrics tracking ([2cc54cf](https://github.com/aragon/app-backend/commit/2cc54cff855c1d8251196fbc22e520e2c6036a87))
* **gauge:** implement gauge retrieval and validation logic with pagination ([47e6f32](https://github.com/aragon/app-backend/commit/47e6f326b64606abf750fad18de5f2ac26d3fb51))
* **gauge:** implement gauge retrieval and validation logic with pagination ([25ca59a](https://github.com/aragon/app-backend/commit/25ca59a42270cd9cacfde9cdc9ff5aaf749a0c5f))
* **gauge:** implement gauge retrieval and validation logic with pagination ([8d83a39](https://github.com/aragon/app-backend/commit/8d83a3953297b9991df25e51dad96cdff3a2d016))
* **gauge:** model index ([52568e1](https://github.com/aragon/app-backend/commit/52568e156af38dbeb45dbfedbe56bd17d6f03576))
* **gauge:** model index ([288ce1e](https://github.com/aragon/app-backend/commit/288ce1e4bd4916b007d4cf589a6c7c5f85fc989f))
* **gauge:** refactor gauge handling and improve error handling in metrics retrieval ([9df5ba1](https://github.com/aragon/app-backend/commit/9df5ba18a59f4349229da8b3ea9bc4c90d7f02fc))
* **gauge:** refactor gauge handling and improve error handling in metrics retrieval ([f4256a3](https://github.com/aragon/app-backend/commit/f4256a3ba6b3a701147950d9508afda5ad58003f))
* **gauge:** refactor gauge metrics handling and introduce GaugeHelper for improved functionality ([78ed332](https://github.com/aragon/app-backend/commit/78ed332b74e04cd7bdf68750ad48ea30af9e42c8))
* **gauge:** remove memberAddress from assertion and adjust voting power retrieval logic ([419f603](https://github.com/aragon/app-backend/commit/419f603ee1c2070a65d27c76ab9cae32c598854d))
* **gauges:** extend API to support active and inactive gauge status ([4d628f5](https://github.com/aragon/app-backend/commit/4d628f5140036eb6591ab0660fca55b4363bff96))
* **gauges:** simplified code by removing intermediate variables and directly using params object ([b295f36](https://github.com/aragon/app-backend/commit/b295f36ee84a45b6fcb2fede3cf25a88b0093398))
* **gauges:** update API filter to handle active and inactive gauge status ([a5c89de](https://github.com/aragon/app-backend/commit/a5c89deaabc1cbe075585f6fb730ee2440a4b8ab))
* **gauge:** update gauge configuration and enhance metrics handling ([42e9ac2](https://github.com/aragon/app-backend/commit/42e9ac2e8bb12582a4d7c5a5141e49bcc0a2a5e9))
* **gauge:** update gauge metrics to include totalMemberVoteCount and currentEpochVotingPower ([fa9c5cd](https://github.com/aragon/app-backend/commit/fa9c5cdc8c4019676c4f8700ea21c76d02861ac5))
* **gauge:** update plugin address reference in gauge info retrieval ([4c866f6](https://github.com/aragon/app-backend/commit/4c866f632d2dc33bfe3825d01ec0f6d2c7f9cd22))
* **governance:** add interfaceType filter for tokenVoting in plugin queries ([ed0d2a8](https://github.com/aragon/app-backend/commit/ed0d2a81b943d160994bd62080f290f713e7fcce))
* **governance:** filter plugins by interface type for token voting ([3ac1e43](https://github.com/aragon/app-backend/commit/3ac1e438bc874bf176b3745c796b6a132e931be9))
* **indexer:** remove unused Transfer event and related imports ([eeeeb78](https://github.com/aragon/app-backend/commit/eeeeb787de16633c4b130dc7595f65bf7993843c))
* **lib:** refactor and enhance LibUtils for improved DAO synchronization and event handling ([e1b32c8](https://github.com/aragon/app-backend/commit/e1b32c8d54cd029234e980d893a9888fc228d393))
* **lib:** refactor and enhance LibUtils for improved DAO synchronization and event handling ([84bef62](https://github.com/aragon/app-backend/commit/84bef624f428c0f50e8012093f914dbbe993c6d4))
* **lock:** add tokenId and holder properties to lockWithdraw state ([303253b](https://github.com/aragon/app-backend/commit/303253b754511ae639db2ba1a62bb41819f7d619))
* **migration:** add migration to remove duplicate native transactions for zkSync mainnet ([cb9b54f](https://github.com/aragon/app-backend/commit/cb9b54f0779f81418824e90922d551ad71034b5b))
* **migration:** implement resetGauges migration to clear gauge data and re-sync plugins ([43febb1](https://github.com/aragon/app-backend/commit/43febb122dcea5e777d99ae7600e48fe5731d57d))
* **migration:** implement update for votingEscrow settings in plugins for ethereumSepolia ([265b462](https://github.com/aragon/app-backend/commit/265b4626321fed636f1cb9efe8e51e3a762c7d0d))
* **permission:** implement getPermissionsByDao endpoint with pagination support ([52c8ef5](https://github.com/aragon/app-backend/commit/52c8ef52063f61272a33a698e6b8ec39aea8d7b3))
* **pluginHandler:** enhance gauge interface handling in plugin logic ([bc3f4d3](https://github.com/aragon/app-backend/commit/bc3f4d3541a8436f9a31b1bdffcd9627097c28ca))
* **pluginHandler:** simplify isBody assignment logic for interface types ([157ca35](https://github.com/aragon/app-backend/commit/157ca35d033fb25c2d662cd1175ea36ef38782f2))
* **pluginHandler:** simplify isBody assignment logic for interface types ([8508a2d](https://github.com/aragon/app-backend/commit/8508a2df9f5b7ef95ca2e9fcedf62c423e2e3cda))
* **pluginHandler:** update isBody assignment for gauge interface type ([92d784b](https://github.com/aragon/app-backend/commit/92d784b754525ab7771c3caac2f3c51695edb4a6))
* **pluginHandler:** update iVotesAddress handling to use tokenAddress for gauge plugins ([8916df6](https://github.com/aragon/app-backend/commit/8916df60f883981879c0b41bdc9d1fcd474827ad))
* **proxyToken:** add handling for governance tokens in token creation logic ([e8e1bf1](https://github.com/aragon/app-backend/commit/e8e1bf1c55e968f45240b21c465999f95e254c0c))
* **proxyToken:** enhance syncable token check to include governance type ([5f02de6](https://github.com/aragon/app-backend/commit/5f02de60d5d0e7212324d409133a1a620f54f546))
* **setting:** add feePercent, minCooldown, and minFeePercent to settings ([504a24c](https://github.com/aragon/app-backend/commit/504a24cd24100b9463c7b2660091f4f24ca88697))
* **tests:** add optional chaining for aragon RPC existence check in provider tests ([a5289c8](https://github.com/aragon/app-backend/commit/a5289c86ebbc534e82a15eb47c2a900a4e7d6065))
* **tests:** add test for handling empty incrementalId in proposal pagination ([ab34022](https://github.com/aragon/app-backend/commit/ab34022069fe115f586a83a6482787b7cfa0a3a5))
* **tests:** add tests for getMerkleGenerationStatus and plugin processing in capitalDistributor ([68515f7](https://github.com/aragon/app-backend/commit/68515f731efeb5fb7f7dd677ddb2724296470d37))
* **tests:** only removed ([3c27057](https://github.com/aragon/app-backend/commit/3c2705761b5d8b4c94501c574306582264fe71ca))
* **tests:** refactor proof array formatting in capitalDistributor tests ([1b2e1d1](https://github.com/aragon/app-backend/commit/1b2e1d1d3a46cb3dd89b0afde64a5d3b77f55c97))
* **tests:** remove console log from VoteRouter pagination test for cleaner output ([ec2493e](https://github.com/aragon/app-backend/commit/ec2493ec3e5740f2f13119e3fd0f89ed009a1c98))
* **tests:** simplify error handling in CapitalDistributor tests ([b08691a](https://github.com/aragon/app-backend/commit/b08691a96e3dbcd60892fecbf6e925453ba54d8d))
* **tests:** simplify parseNetspec stubs in decodeAction tests ([dfd56c0](https://github.com/aragon/app-backend/commit/dfd56c0755141d02b45e6e028bbabc736849f66a))
* **tests:** update aragon RPC existence check for ethereumSepolia in provider tests ([06ecdd2](https://github.com/aragon/app-backend/commit/06ecdd2bfead7d3613eb13253860d50cf3a4f22a))
* **tests:** update syncACompleteDao calls to include fromBlock parameter ([0fa5c3d](https://github.com/aragon/app-backend/commit/0fa5c3d09ab82d2ef81d7d63bbe66705d16be4d2))
* **tests:** update syncACompleteDao calls to include fromBlock parameter ([887b42a](https://github.com/aragon/app-backend/commit/887b42ae036712455f327973ed6f7846279cd884))
* **tests:** update syncACompleteDao calls to include fromBlock parameter ([da2ee3d](https://github.com/aragon/app-backend/commit/da2ee3d5522cd2fce733f58d3de58b8f2602005a))
* **tests:** update syncACompleteDao calls to include fromBlock parameter ([117fddd](https://github.com/aragon/app-backend/commit/117fdddc0901f328f5a208fee697314581fe603c))
* **tests:** update syncACompleteDao calls to include fromBlock parameter ([36f8295](https://github.com/aragon/app-backend/commit/36f8295e4172ee17d2627995d1999f2fde4cd305))
* **token:** fix the decodeAction test ([7370732](https://github.com/aragon/app-backend/commit/7370732d199b562209f2283678c4740018573c43))
* **utils:** integrate Bottleneck for rate limiting on log retrieval ([a1fb139](https://github.com/aragon/app-backend/commit/a1fb139dd941d3977bad00c8cca6560a2c678c1f))
* **utils:** unit test ([43b0a7b](https://github.com/aragon/app-backend/commit/43b0a7b86214d9b142a62ea563edb283df4e594d))
* **voteGauge:** update IVoteIdParams to IVoteGaugeIdParams for improved type safety ([ebdefb1](https://github.com/aragon/app-backend/commit/ebdefb1ad17259c7b2fbbdb77c1bac4badc9eca5))

## [0.16.1](https://github.com/aragon/app-backend/compare/v0.16.0...v0.16.1) (2025-11-03)


### Bug Fixes

* **blockchainLogCrawler:** ensure response data is always returned as an array ([fa08068](https://github.com/aragon/app-backend/commit/fa080687c6f14c0cf4e88e57b3655b597325f0bb))

# [0.16.0](https://github.com/aragon/app-backend/compare/v0.15.0...v0.16.0) (2025-10-24)


### Bug Fixes

* **device.spec:** remove leading whitespace from user agent string ([c0390dc](https://github.com/aragon/app-backend/commit/c0390dc298bb497271ff515fc9da8082abb93b95))
* **external.spec:** update Sentry new package ([ff6d300](https://github.com/aragon/app-backend/commit/ff6d300ea62f252e8c7b16a5f5448d6c375fc8c7))
* **migration:** correct syntax in uninstalled plugin migration script ([1b82c7b](https://github.com/aragon/app-backend/commit/1b82c7b174a7c14aae1f0aba3f0fbb9fbec20851))


### Features

* **migration:** add migration to fix uninstalled plugins wrongly marked as unsupported ([91ec9da](https://github.com/aragon/app-backend/commit/91ec9da66f2d8109d9a859612a0b06b1c53a4044))
* **migration:** enhance logging for uninstalled plugin migration process ([558fa14](https://github.com/aragon/app-backend/commit/558fa14496564d564a413237d8ba0b03a36791bd))

# [0.15.0](https://github.com/aragon/app-backend/compare/v0.14.0...v0.15.0) (2025-10-23)


### Bug Fixes

* **blockchainLogCrawler:** add missing newline at end of file ([32f2e07](https://github.com/aragon/app-backend/commit/32f2e07dbc18db623816bf8fde02b827b1213756))


### Features

* **config:** add Transfer event configuration with empty handlers ([9d5c8e1](https://github.com/aragon/app-backend/commit/9d5c8e15124081b26188d0f5c6af4e833ba6c48d))
* **configIndexer:** add Transfer event configuration ([12b5cb6](https://github.com/aragon/app-backend/commit/12b5cb6fec2e0b9774df41b32389feaa013142c4))
* **configIndexer:** add Transfer event configuration ([8057359](https://github.com/aragon/app-backend/commit/80573590a2fb789dc0a13063aee0c78f6c03ab36))
* **config:** remove unused Transfer event configuration ([409a63d](https://github.com/aragon/app-backend/commit/409a63d1da09d60e66fb2e35a4494e6868bf841f))
* **config:** update AVAX mainnet configuration parameters and add Transfer event ([871ad2d](https://github.com/aragon/app-backend/commit/871ad2d7c34e59a78fed7d54b673e2e01cfc716e))
* **config:** update AVAX mainnet configuration parameters and fix test code ([ad6f165](https://github.com/aragon/app-backend/commit/ad6f1659308fda45f220fffae00a8ed58f9e0487))
* **contractNetspec:** add move coverage for contract netpsec helper adding vyper support test ([432548e](https://github.com/aragon/app-backend/commit/432548e77788eb46e8361a25f4da6693f7cc397d))
* **crawler:** refactor highest block processed state even though no logs found ([51671c3](https://github.com/aragon/app-backend/commit/51671c3f9094d9303f879bb7abd2807357627621))
* **crawler:** refactor highest block processed state even though no logs found ([5c7d1eb](https://github.com/aragon/app-backend/commit/5c7d1ebf833ffabfb8130d1738f151b5f2c16883))
* **crawler:** update highest block processed logic to handle empty sorted logs ([108a671](https://github.com/aragon/app-backend/commit/108a67125ac4d8564b3ad6c120084e37058810d1))
* **dao:** add exclusion filter for specified DAO addresses in pagination query ([503c30d](https://github.com/aragon/app-backend/commit/503c30dc6f91d6488d4088915f8d00c6799012b9))
* **dao:** improve filtering logic for DAO addresses and networks ([7ae9c1a](https://github.com/aragon/app-backend/commit/7ae9c1a4d9acf4380d301c04c415ab3188375664))
* **exitQueue:** add ExitQueuedV2 event and update related configurations ([b38c930](https://github.com/aragon/app-backend/commit/b38c930e505cd348ecdf18b95506b4b846b5647d))
* **exitQueue:** add ExitQueuedV2 event and update related configurations ([8161246](https://github.com/aragon/app-backend/commit/8161246cca4e3ce9ef733fe8892ca91591c97f02))
* **natspec:** add compiler version handling and detection for Solidity and Vyper contracts ([ccc2c83](https://github.com/aragon/app-backend/commit/ccc2c836d327563651495435aad93443fcb83e47))
* **networks:** add AVAX mainnet configuration and mappings ([0caed4b](https://github.com/aragon/app-backend/commit/0caed4b941974b5cf502e9a5ec68bc73c7fe3cf7))
* **networks:** add AVAX mainnet configuration and mappings ([e68ca99](https://github.com/aragon/app-backend/commit/e68ca99ed5380fd162070ebb110866f91f677e13))
* **networks:** fix AVAX mainnet mapping syntax ([ab6d700](https://github.com/aragon/app-backend/commit/ab6d700e43af8abf4a81ea3b2452a45489090d00))
* **networks:** update AVAX mainnet configuration parameters ([9ec2c34](https://github.com/aragon/app-backend/commit/9ec2c343250159c974a1ad59b87d490a14e3268b))
* **proposalHandler:** simplify block number assignment in case of from and to same ([b6305dd](https://github.com/aragon/app-backend/commit/b6305dd49d9fa1c42a940bbd7c2ca80b205a90ea))

# [0.14.0](https://github.com/aragon/app-backend/compare/v0.13.0...v0.14.0) (2025-10-15)


### Features

* **natspec:** add support for Vyper contracts and compiler version detection ([906100e](https://github.com/aragon/app-backend/commit/906100e6407910557dd61b76c486119dfc311fae))

# [0.13.0](https://github.com/aragon/app-backend/compare/v0.12.0...v0.13.0) (2025-10-09)


### Bug Fixes

* **blockchain:** remove invalid block range params message for Optimism ([fca4468](https://github.com/aragon/app-backend/commit/fca4468f9b84c318bb97d4aa37823b89d07cf548))
* **blockchain:** remove invalid block range params message for Optimism ([5bf399f](https://github.com/aragon/app-backend/commit/5bf399f98435198538f32f426b03afe49394c386))
* **governance:** update logger calls from error to warning for unsupported plugin types ([e19557f](https://github.com/aragon/app-backend/commit/e19557f547b93cbf7ce8240248dfc39010425f21))
* **memberController:** handle errors in member pagination and return empty response ([37d1d0a](https://github.com/aragon/app-backend/commit/37d1d0ab2557f7e1cbf915932d733d09cdf12fca))
* **plugin:** adjust OFFSET_TO_BLOCK default value and refine plugin address filtering ([4009f35](https://github.com/aragon/app-backend/commit/4009f35f5888eb65bec929c20e8c5f804aa9648c))
* **plugin:** adjust OFFSET_TO_BLOCK default value and refine plugin address filtering ([3bb3460](https://github.com/aragon/app-backend/commit/3bb3460d8b73ebd1781479dc4a5b8a726e483f69))
* **plugin:** adjust OFFSET_TO_BLOCK default value and refine plugin address filtering ([b07d6fc](https://github.com/aragon/app-backend/commit/b07d6fcb2fb6ae52af74f71db1c884bba180492b))
* **plugin:** prevent updating plugin if used by other plugins ([6f0ea5b](https://github.com/aragon/app-backend/commit/6f0ea5bb06cd0b553e0ef14f37b4d376f73b3ffa))
* **plugin:** prevent updating plugin if used by other plugins ([b2cb2bb](https://github.com/aragon/app-backend/commit/b2cb2bb6be9cf62b8f61067f34e415274f3e2c87))


### Features

* add description index and update regex for search functionality ([abba4b5](https://github.com/aragon/app-backend/commit/abba4b5d63dfa269d96939282ba6c69689186d03))
* **blockchain:** add error message for invalid block range parameters on optimism ([f5fdcfe](https://github.com/aragon/app-backend/commit/f5fdcfe87bc95b0f3cc836f320c07e699e7dcb37))
* implement backend exploration for plugins/by-dao with installation status ([fe95d8e](https://github.com/aragon/app-backend/commit/fe95d8e8b12e23e8851ae460d7070ea61a864b9e))
* **logging:** change error logging to warning for token information retrieval failures ([ca4dca8](https://github.com/aragon/app-backend/commit/ca4dca88e252261be65ab13e470669ca9312461b))
* **logging:** change error logging to warning for token information retrieval failures ([ea2f706](https://github.com/aragon/app-backend/commit/ea2f7061c560082f6e1aa716b0441f6921e378ce))
* **plugin:** add abandoned status for uninstalled plugins and update subPlugin handling ([d6713f9](https://github.com/aragon/app-backend/commit/d6713f91242f721b90012b0fb8dbb691422aec8c))
* **plugin:** add abandoned status for uninstalled plugins and update subPlugin handling ([00e82d6](https://github.com/aragon/app-backend/commit/00e82d6f162d3e2b6ae1b2d15580db45ddad9938))
* **plugin:** add log plugin setup processor endpoint and validation schema ([b07d17e](https://github.com/aragon/app-backend/commit/b07d17eea79959b1dbdd15b43286a6b37e1976e8))
* **plugin:** add log plugin setup processor endpoint and validation schema ([f5a36aa](https://github.com/aragon/app-backend/commit/f5a36aa96a292d82103c283696c3188976218c02))
* **plugin:** enhance permissions parsing for setup data ([d9c475f](https://github.com/aragon/app-backend/commit/d9c475f71946e281141fdfbc3a335baed64688cd))
* **plugin:** set default plugin address for log plugin setup ([56cfa92](https://github.com/aragon/app-backend/commit/56cfa92ae72b38043769612a35614af2b40002a4))
* sanitize search input for regex functionality in models ([61685c0](https://github.com/aragon/app-backend/commit/61685c0cdf25de21e6ffe20b699b0d05c268f954))
* **search:** escape special characters in search input for regex compatibility ([50ecdf8](https://github.com/aragon/app-backend/commit/50ecdf8641cae2e7d825a7eb82f7d61402cf7e37))
* **search:** strip unwaneted character that could case mongo error ([2a580a4](https://github.com/aragon/app-backend/commit/2a580a42a50e8965562dbc40e7dbf5811816c2a4))
* **search:** update regex to allow partial matches in search functionality ([7c91deb](https://github.com/aragon/app-backend/commit/7c91deb36c013801c4981cfb8d57dc8f81bb0e42))

# [0.12.0](https://github.com/aragon/app-backend/compare/v0.11.1...v0.12.0) (2025-09-23)


### Bug Fixes

* **capitalDistributor:** correct reward amounts in uploadMembersList tests ([a64547c](https://github.com/aragon/app-backend/commit/a64547cf47dea8ea3b57d815b1f2f0d6158fe5c5))
* **capitalDistributor:** remove exclusive focus from uploadMembersList test suite ([21211c0](https://github.com/aragon/app-backend/commit/21211c0b4e394e39aad79198f6efff5af2d4f399))
* **capitalDistributor:** replace members list with preserved claims and update totals ([bc4895e](https://github.com/aragon/app-backend/commit/bc4895e64ba643591b80c57e6be872da30aedc0f))
* **capitalDistributor:** simplify insertOps mapping by removing unused index parameter ([4f8d96c](https://github.com/aragon/app-backend/commit/4f8d96cf39e48dd9b1882cce598b4a1cf68d45fa))
* **capitalDistributor:** sort rewards by address before upserting ([e236137](https://github.com/aragon/app-backend/commit/e236137c9666d6b8303f11375a9e39a07c88a1e2))
* **capitalDistributor:** streamline reward existence checks in tests ([6293c6a](https://github.com/aragon/app-backend/commit/6293c6a64dae630782fefafec1e85280b12af738))
* **capitalDistributor:** update success message for uploadMembersList to reflect replacement ([bc23e47](https://github.com/aragon/app-backend/commit/bc23e47b350122e246f961faf43922120e71d296))
* **fetchRates:** include logo in token update comparison for consistency ([085f278](https://github.com/aragon/app-backend/commit/085f278cac60d13fad4fcc6c6b819ab125ec579a))
* **fetchRates:** include logo in token updates for consistency ([23519d3](https://github.com/aragon/app-backend/commit/23519d33497f094cc2c56153bcea65ba92e2b114))
* **member:** update tokenAddress handling logic in member retrieval ([3054d6c](https://github.com/aragon/app-backend/commit/3054d6c87ecdd551894c04609d3904eecee5a77a))
* remove redundant import and update function selector reference in proposalHandler ([e779522](https://github.com/aragon/app-backend/commit/e779522897461dc6af3ffe7ca44521e4b3814dde))


### Features

* add function selector for UpgradeToAndCall action and update related imports ([db5576e](https://github.com/aragon/app-backend/commit/db5576e3723633d01f44214431cc58ddbe3ed9df))
* add index property to CampaignReward and update insert operations ([baebe45](https://github.com/aragon/app-backend/commit/baebe45f070f3383a71d3fa9de8b7838d407af26))
* add migration to fix DAO version and implementation address ([29e68e0](https://github.com/aragon/app-backend/commit/29e68e01f7dc9e4f05bc75428f69a969258e4417))
* add migration to fix DAO version for executed proposals ([2e1c2ab](https://github.com/aragon/app-backend/commit/2e1c2abe0c08b36327d031e07dcd5ad8f26ff2ed))
* add network information to logs and refactor active job management ([1b91663](https://github.com/aragon/app-backend/commit/1b91663105184e5f283970ed3d3f431c576f29f6))
* add network information to logs and refactor active job management ([3f3ff2d](https://github.com/aragon/app-backend/commit/3f3ff2de1e59c1c65dca363b1f7ff967b80f1913))
* **AragonReQueueService:** remove DAO crawler logic and adjust related tests ([f083fe5](https://github.com/aragon/app-backend/commit/f083fe56e66d2638c255ace72083c2204e1aabf5))
* implement DAO upgrade handling in ProposalHandler ([5e41a9d](https://github.com/aragon/app-backend/commit/5e41a9de68cc9c0bc5e05a4f5d81d3844c6c730e))
* refactor token handling and improve transaction safety ([7ecda54](https://github.com/aragon/app-backend/commit/7ecda5474d69529385bb69d092c35076eba5d05e))
* refactor token handling and improve transaction safety ([eb74389](https://github.com/aragon/app-backend/commit/eb743898460331d3034adb1e6457b1be50fa0dc2))
* remove token price fetching and set default values for amountUsd ([1f64a72](https://github.com/aragon/app-backend/commit/1f64a728a4102398ec3893382dc762a155520b33))
* **tenderly:** implement simulation controller and router for Tenderly integration ([8d6e191](https://github.com/aragon/app-backend/commit/8d6e1915bb01bdc4ae08072b31820409aab9a516))
* update simulation status retrieval in simulation.ts ([fd30884](https://github.com/aragon/app-backend/commit/fd30884743065be072775634146cf05945ed5cac))
* update token price handling to set default amountUsd to zero ([54d51c4](https://github.com/aragon/app-backend/commit/54d51c4a713eac7be434294b1a5bccad9b7358f8))

## [0.11.1](https://github.com/aragon/app-backend/compare/v0.11.0...v0.11.1) (2025-09-19)


### Bug Fixes

* **capitalDistributor:** replace members list with preserved claims and update totals ([ac33bec](https://github.com/aragon/app-backend/commit/ac33bec82422da02b449d73b5485a84b89b99e41))
* **capitalDistributor:** simplify insertOps mapping by removing unused index parameter ([0b25b8e](https://github.com/aragon/app-backend/commit/0b25b8ecf5bda5ab604a5ef32859e195c9bdf116))
* **capitalDistributor:** streamline reward existence checks in tests ([4a3dff3](https://github.com/aragon/app-backend/commit/4a3dff3aed2a52fc00d012a2f6bdb0a514303fb5))
* **capitalDistributor:** update success message for uploadMembersList to reflect replacement ([78323f8](https://github.com/aragon/app-backend/commit/78323f8c5861211defb773c8de7ebbe1383e4502))

# [0.11.0](https://github.com/aragon/app-backend/compare/v0.10.0...v0.11.0) (2025-09-11)


### Bug Fixes

* **capitalDistributor:** refactor rewards handling to simplify validation and improve structure ([5389484](https://github.com/aragon/app-backend/commit/5389484ee9b9bab43998dcfb355fc561a48062c3))
* **erc20TransferProcessor:** handle scam tokens by returning null instead of throwing errors ([b1e26cb](https://github.com/aragon/app-backend/commit/b1e26cbf06ea36c049a24c6dcdcd9ff7a93a5e72))
* **erc721TransferProcessor:** cast result of addTokenMetadata to any for type consistency ([15a874f](https://github.com/aragon/app-backend/commit/15a874ff7ee3e54aec35cc2cdcce13244d42af40))
* **executeHandler:** simplify decoded object assignment with conditional fallback ([5095949](https://github.com/aragon/app-backend/commit/5095949d0ae16c9aab80473a9da931a12d8bd256))
* **pluginHandler:** add stageIndex and parentPlugin properties to plugin updates ([f85f73d](https://github.com/aragon/app-backend/commit/f85f73d235d7694f81348e2815fe9ba4cd6ea1a2))
* **pluginHandler:** enhance plugin update logic and add inherited properties handling ([19fdcb9](https://github.com/aragon/app-backend/commit/19fdcb911e9ea988697f575c9262bc0497771b81))
* **pluginHandler:** enhance plugin update logic and add inherited properties handling ([8882c41](https://github.com/aragon/app-backend/commit/8882c4183c059d0c0078d485b6fe16838acf5dc9))
* rename address parameter to daoAddress in queue and index tests for clarity ([e34eb87](https://github.com/aragon/app-backend/commit/e34eb8739c7941d5a60ade17dd2879816aebf087))


### Features

* **logz:** errors ([bc86754](https://github.com/aragon/app-backend/commit/bc867547db204e65b8dab213e646bed3740143a5))
* **logz:** errors ([bfdcdf8](https://github.com/aragon/app-backend/commit/bfdcdf8889d078f2a943da9477e0c29a4c9ecda4))
* **taskService:** add lock management fields and improve task locking logic ([e833998](https://github.com/aragon/app-backend/commit/e8339981e608e3ecbe0aa38cb7171fc30c5df6da))
* **taskService:** add lock management fields and improve task locking logic ([d28c118](https://github.com/aragon/app-backend/commit/d28c11884f8e24ade17dd8a826c185b865e51d68))
* **taskService:** add lock management fields and improve task locking logic ([6def11f](https://github.com/aragon/app-backend/commit/6def11fc1000dc06a555603cfe9bb67027159cc6))
* **taskService:** add lock management fields and improve task locking logic ([4c6cafa](https://github.com/aragon/app-backend/commit/4c6cafa8174cbfde27b47099415c8389ba5310ef))

# [0.10.0](https://github.com/aragon/app-backend/compare/v0.9.0...v0.10.0) (2025-09-11)


### Bug Fixes

* **campaignLifecycle:** skip CapitalDistributor Campaign Lifecycle tests ([37cf397](https://github.com/aragon/app-backend/commit/37cf3978aded157d86c305888a5be7dfc9e21256))
* **campaignMerkleRoot:** update update method and improve test cases ([f49cf27](https://github.com/aragon/app-backend/commit/f49cf27007fbf6aa55af8927b69fef9c3c959e6a))
* **campaignMerkleRoot:** update update method and improve test cases ([a822adb](https://github.com/aragon/app-backend/commit/a822adbf5179e31b3804e77211158b60969a94f5))
* **campaignMerkleRoot:** update update method and improve test cases ([c80ad8c](https://github.com/aragon/app-backend/commit/c80ad8c0192ee4b0bfc04b58fdffbacf16d77730))
* **campaignMerkleRoot:** update update method and improve test cases ([b1b6302](https://github.com/aragon/app-backend/commit/b1b63021ece7afe117c4c88cf24552984f797eba))
* **campaignMerkleRoot:** update update method and improve test cases ([44b17ce](https://github.com/aragon/app-backend/commit/44b17cecb88bfe2e080ab53375db3501162659f9))
* **campaign:** remove multipleClaimsAllowed property from campaign models and tests ([03452f4](https://github.com/aragon/app-backend/commit/03452f4ad5ce738fb9c2e6f109a46194edb9be9d))
* can createproposal vp ([#809](https://github.com/aragon/app-backend/issues/809)) ([569d01d](https://github.com/aragon/app-backend/commit/569d01dd125ab227818864b9510987becaaac685))
* **capitalDistributor.spec:** streamline event handling by consolidating function arguments ([f920bcd](https://github.com/aragon/app-backend/commit/f920bcd32747b5c789497a469a8f3a4a3b76a648))
* **capitalDistributor:** add return object for Merkle data generation ([c46be10](https://github.com/aragon/app-backend/commit/c46be10cc5872f6076c5b0d8a0e3ef7a82281eb1))
* **capitalDistributorGovernance:** add address validation for rewards list ([4fd7039](https://github.com/aragon/app-backend/commit/4fd7039e825eaa37cfd9674bbd208e75dd01d32e))
* **capitalDistributorGovernance:** optimize merkle tree generation and add logging for progress ([af0c2ba](https://github.com/aragon/app-backend/commit/af0c2ba63b211204980b334a6e1c2e51e7a4ce18))
* **capitalDistributorGovernance:** optimize merkle tree generation and add logging for progress ([9907371](https://github.com/aragon/app-backend/commit/990737107be447280035e49872aaba964281da08))
* **capitalDistributorGovernance:** remove describe.only to enable all tests ([6ffa7d7](https://github.com/aragon/app-backend/commit/6ffa7d7fb5001b1e7e13c46eed6a8f7b45f6588d))
* **capitalDistributor:** specify return type for router method ([299df7b](https://github.com/aragon/app-backend/commit/299df7b0a03b858ee9dfdd3de52a25475ffadac9))
* **capitalDistributor:** update event handling and improve metadata field naming ([1487574](https://github.com/aragon/app-backend/commit/1487574711809ce946962a6aec56be8f987ffe9c))
* **capitalDistributor:** update interface type handling and improve tests ([df0c779](https://github.com/aragon/app-backend/commit/df0c779d93cf05d4640bfc45ded1cedbd3e6e349))
* change logger error to warn for minLockSet event in governanceVeHandler ([9a49c5c](https://github.com/aragon/app-backend/commit/9a49c5ca272e0bf7284cea6b3a0e64f6f9fbd5fe))
* conflicts ([fd7e261](https://github.com/aragon/app-backend/commit/fd7e261d47f46baa6b8c72a096f55f885985dfee))
* correct variable names and improve null checks in multisig and proposal handlers ([8b67321](https://github.com/aragon/app-backend/commit/8b673210c61933ac5a5baa06cc344d4ddc962095))
* **decodeAction:** ensure links and stageNames default to empty arrays ([0874952](https://github.com/aragon/app-backend/commit/08749529d268840daac9647a137eda49c6bd3c77))
* fixed typo ([edf505b](https://github.com/aragon/app-backend/commit/edf505b0f43fb780bbe79258db38468e9e81d8c3))
* fixed typo ([1b958d3](https://github.com/aragon/app-backend/commit/1b958d3959e78d3043aebc00ba619a563f779f63))
* format ([18685c0](https://github.com/aragon/app-backend/commit/18685c08fa700e40500929c96272e867c899ee68))
* handle cumulative lock balances in LockManager ([#813](https://github.com/aragon/app-backend/issues/813)) ([37e2fc8](https://github.com/aragon/app-backend/commit/37e2fc801d73ecf93f5a0e0143c72dcf43e9ea4b))
* handle potential null values for plugin and token addresses ([0f2a259](https://github.com/aragon/app-backend/commit/0f2a2591f778059a23bcd7afc9d8fc7911e97680))
* handle voteCast for proposals without tokenAddress ([1073fd7](https://github.com/aragon/app-backend/commit/1073fd753b32a67785ebf1c82e6b1b8dc9de8043))
* **index.spec:** add hasDelegate property to token stubs for governance checks ([fd3be7e](https://github.com/aragon/app-backend/commit/fd3be7e10116e2472eb000c7de29cd2aafa77831))
* **index:** correct governance token validation logic for ERC721 and escrowAdapter ([24fc994](https://github.com/aragon/app-backend/commit/24fc9944a079b6bf35560500b29191c8557c0904))
* **index:** enhance governance token validation to include ERC721 and delegate check ([cffc09c](https://github.com/aragon/app-backend/commit/cffc09c2111e18e76a250ebfaf2feefc19966614))
* **lock:** index true in vote clear ([fd35ca3](https://github.com/aragon/app-backend/commit/fd35ca35161f2e725345fb877beda39ae0272e94))
* **lockToVoteHelper:** convert mock supply to number for total supply test ([2c3e650](https://github.com/aragon/app-backend/commit/2c3e650f6b20dc981665e1c17db3ec784b5d44f8))
* **lockToVoteHelper:** convert supply to number before returning as string ([26d23c7](https://github.com/aragon/app-backend/commit/26d23c71aa6363cddf46a06da125d7e3974dd7f6))
* **proxyToken:** set token type and underlying for escrow adapter ([e514ad1](https://github.com/aragon/app-backend/commit/e514ad1b28692d2e36984187c2e8a6fe10a8c325))
* rename address parameter to daoAddress in queue and index tests for clarity ([05e0e7b](https://github.com/aragon/app-backend/commit/05e0e7b159f69c91d6ab18902cfa6757060de9df))
* resolve Mongoose duplicate index warnings ([#814](https://github.com/aragon/app-backend/issues/814)) ([1e96b06](https://github.com/aragon/app-backend/commit/1e96b06c87282d5b4749a8369b637aab8d1955b8))
* return null instead of throwing error ([970d6dd](https://github.com/aragon/app-backend/commit/970d6ddf92d67f9286b9d7555d88d2fe97998a15))
* save and retrieve token address in queue processing; update logger to error for token issues ([86e7d46](https://github.com/aragon/app-backend/commit/86e7d46c2110afcbc56b32d0d922d683a4ef3b7c))
* **token.spec:** add missing comma in token address object ([ba8a018](https://github.com/aragon/app-backend/commit/ba8a0185168bff8205719a36a0d000e07297bb12))
* **tokenUtils:** enhance scam token detection with additional keywords and red flag checks ([dc4c2ba](https://github.com/aragon/app-backend/commit/dc4c2ba20d7dd2c20f83a9ba1f4836f4a5de1e06))
* update parameter naming for dao transactions to improve clarity ([bac6f16](https://github.com/aragon/app-backend/commit/bac6f16c4e1ec43d07c36332a7d1b970e9dbfb89))
* update test case in proposal handler ([c3fd0da](https://github.com/aragon/app-backend/commit/c3fd0daf80a1973e7e2f76bfd295d07dd9963ab8))
* update UpdateVoteSettings action decoding so it supports lockToVote ([9b0c585](https://github.com/aragon/app-backend/commit/9b0c585098c0329a83a341d032575c08db3a3e05))
* update voter input to be indexed in LockManager ([ad8c593](https://github.com/aragon/app-backend/commit/ad8c593a804cfdcf068cb5f732ed318428ff9791))
* **upload:** add configurable max file size for uploads ([406ca19](https://github.com/aragon/app-backend/commit/406ca19d497f908407162b8a626b63658438bf13))
* **vote:** add filter for voteCleared status in query ([fafc034](https://github.com/aragon/app-backend/commit/fafc03456057a3ac430234571396a542746cbb04))


### Features

* add CREATE_PROPOSAL_PERMISSION and update findProposalConditionAddress method ([cd74ec4](https://github.com/aragon/app-backend/commit/cd74ec43268f4c65ded1664f53afec3adabf6f2d))
* add enableOfacCheck, blockedCountries, and termsConditionsUrl fields ([0d9f097](https://github.com/aragon/app-backend/commit/0d9f097c8e62a539237ade23142c39303f4bdd91))
* add ended state to campaigns and update related error handling ([d43d8bb](https://github.com/aragon/app-backend/commit/d43d8bbff94dec301c51d81d3a41b51d2bcd882b))
* add error message for oversized response in blockchainLogCrawler ([cf5230f](https://github.com/aragon/app-backend/commit/cf5230f3ffba2aa002b1d2cc7254a41f503b7ec2))
* add migration for proposalCreationConditionAddress and update related models ([26b16a9](https://github.com/aragon/app-backend/commit/26b16a91a8bd7a32686ed5558c02ef9d6840b89b))
* add migration simulation tests and unique member count functionality ([ba15ce7](https://github.com/aragon/app-backend/commit/ba15ce7f9b0aa0fa1ff579b2b6b7f9064c323fa3))
* add migration simulation tests and unique member count functionality ([74195cb](https://github.com/aragon/app-backend/commit/74195cbc8208bb58ee5c1d1c5a99a733150d025e))
* add migration simulation tests and unique member count functionality ([fe99e42](https://github.com/aragon/app-backend/commit/fe99e422c6124b2afced650948378ebc5e831361))
* add mock data for multisig members and update migration tests ([865f974](https://github.com/aragon/app-backend/commit/865f974568d71edcfda07d03f5e1dba194f74160))
* add proposalActions queue handling in AragonDaoService ([dd99ac2](https://github.com/aragon/app-backend/commit/dd99ac2b3b3e7e2202708476bc56ff2522ab7e1d))
* add proposalActions queue handling in AragonDaoService ([52f8bdb](https://github.com/aragon/app-backend/commit/52f8bdb057f26c7ed752b129789d0efa7420d8b2))
* add return type to router methods across multiple files ([d628f69](https://github.com/aragon/app-backend/commit/d628f69fe92023fd8593b48950fede354f4e4e30))
* add throttling options for RabbitMQ message sending and refactor transaction handling ([4e8f018](https://github.com/aragon/app-backend/commit/4e8f0185a2f9c8f220bf84ebc226bcfb4e979638))
* add total claimed and total rewards tracking to campaigns ([11abaa4](https://github.com/aragon/app-backend/commit/11abaa42195d40594d0b217c94a4fedee49ba204))
* **batch:** todo ([8438b04](https://github.com/aragon/app-backend/commit/8438b041520527366a1f18318f6ad230b86bc981))
* **campaign:** unit test ([0887621](https://github.com/aragon/app-backend/commit/0887621b368b3b6ead5b8116271d654656f9a996))
* **campaign:** unit test ([fa18393](https://github.com/aragon/app-backend/commit/fa18393007415eb9942700104dbdecee4307fc2c))
* **campaign:** unit test ([edc06bf](https://github.com/aragon/app-backend/commit/edc06bfcbb4e563a522cd6f30302c2d79690e269))
* **capital:** capital distributor init ([c28cc83](https://github.com/aragon/app-backend/commit/c28cc839363196737611851fd9367d72fde96eb6))
* **capital:** capital distributor router and controller with pagination support for campaigns ([15db24e](https://github.com/aragon/app-backend/commit/15db24e88224a3296a8ccd3b92728a3cb17a6b5a))
* **capitalDistributor:** implement CampaignMerkleRoot model and related tests ([7054aa7](https://github.com/aragon/app-backend/commit/7054aa76b3f5f66f5b829af5f6228895d5f98084))
* **capital:** enhance capital distributor with campaign metadata and upload functionality ([ada0492](https://github.com/aragon/app-backend/commit/ada0492d866b6b488f3661f6c54264801aac8d35))
* **capital:** remove unnessary packages ([75e4426](https://github.com/aragon/app-backend/commit/75e44264a793511fff7af589b1c6a727ff5724ce))
* **capital:** revert ([eab153a](https://github.com/aragon/app-backend/commit/eab153a54ca55ea1128159ed5b23c10c51423090))
* **capital:** suggestions ([c9c9291](https://github.com/aragon/app-backend/commit/c9c9291f5f86506ffa386b33eba9348deded335a))
* **capital:** suggestions ([edcfb78](https://github.com/aragon/app-backend/commit/edcfb78b0835dc3e65b4ce7911cda11af7969028))
* change logger error messages to warnings for improved log clarity ([978e17e](https://github.com/aragon/app-backend/commit/978e17e4ba8be4ade2d86afd77f90c5fbd8f1b3b))
* change logger from info to verbose for improved logging detail in permission handling ([f547630](https://github.com/aragon/app-backend/commit/f5476308915eaf098290bdce6439bb8a5d32ac45))
* **dao:** add support for plugin members in member address resolution ([9b84776](https://github.com/aragon/app-backend/commit/9b847760930bb99e14fb74d0e352fbac8b0164c3))
* **dao:** refactor getDaosByMember ([1e34df3](https://github.com/aragon/app-backend/commit/1e34df33821148ed43dbecff24d8f1a69af16157))
* daoTransferHandler ([83f01e1](https://github.com/aragon/app-backend/commit/83f01e16ca8fbe73fd6b6046190c50c9b646c4b3))
* daoTransferHandler ([9a3e1d7](https://github.com/aragon/app-backend/commit/9a3e1d7444085359260e11055dd5cadf713868de))
* daoTransferHandler ([6030454](https://github.com/aragon/app-backend/commit/6030454c06407ccb8e3177a8bd521897eb9fe20c))
* daoTransferHandler ([840760a](https://github.com/aragon/app-backend/commit/840760a6954c19ead672e3bce7916b1f17de84ae))
* daoTransferHandler ([3326115](https://github.com/aragon/app-backend/commit/3326115afa101e786bd38c653ee110fad47f6354))
* daoTransferHandler ([4eeeb46](https://github.com/aragon/app-backend/commit/4eeeb46b96b866fbc715409f8b33a66ce2f65bec))
* docker instances ([961fe4a](https://github.com/aragon/app-backend/commit/961fe4a646a9a7662cfd982ece4818929f563301))
* enhance campaign metadata to include resource links and type ([69766c6](https://github.com/aragon/app-backend/commit/69766c6037f1e895031bfbda42986c34283a77f3))
* enhance campaign metadata to include resource links and type ([0c6ef14](https://github.com/aragon/app-backend/commit/0c6ef14fb846ce83a299bbad65de698b0b536141))
* enhance contract name extraction in EVM Explorer client ([94f8d80](https://github.com/aragon/app-backend/commit/94f8d8008818293f02ad42e8cdb654c991cb58c0))
* enhance dao.spec.ts to verify facet stage and collection lookups ([510f8ec](https://github.com/aragon/app-backend/commit/510f8ec6fd4b30b1ae29a8ee526a7579b51777d1))
* enhance governance functionality with plugin metrics and refactor tests for clarity ([02e65d8](https://github.com/aragon/app-backend/commit/02e65d877bf1df78317cbc03380b6f01ba279396))
* enhance governance handling and improve event decoding in proposal processing ([027bcd1](https://github.com/aragon/app-backend/commit/027bcd15156863e6adf8a8a331b2add52ef25a7f))
* enhance governance handling and improve event decoding in proposal processing ([c4f31df](https://github.com/aragon/app-backend/commit/c4f31dfb59e386629ea0b9f6603cb953f71506d8))
* enhance text signature generation for contract function calls ([28b1952](https://github.com/aragon/app-backend/commit/28b195289091a7d8e34beba9c8d7ab3ebdbe151f))
* enhance uploadMembersList to include plugin existence check and remove redundant validation ([17704ca](https://github.com/aragon/app-backend/commit/17704ca1a28b8d6c5390f37e27cbb03656e608ca))
* ensure session transactions are committed and ended in governance files ([a49bb0e](https://github.com/aragon/app-backend/commit/a49bb0eec23d42f501c3b8cbdba0229a5e51f2e8))
* fix ([eb40361](https://github.com/aragon/app-backend/commit/eb4036118ebcac4b8285b44e648dacd31dbf4b9e))
* fix conflicts ([df8e9fe](https://github.com/aragon/app-backend/commit/df8e9fec2c4e4f2ad0aaa37ae420d1a213080309))
* fix conflicts ([c920af7](https://github.com/aragon/app-backend/commit/c920af7f5c2a612d0b1e14e1df1fdd5deb06b28a))
* fix conflicts ([e2a1098](https://github.com/aragon/app-backend/commit/e2a10982d1c3a231439f0204f42be8267373c99f))
* fix conflicts ([dc9344d](https://github.com/aragon/app-backend/commit/dc9344debdb0d5753a9be47cfc2559be7fde4353))
* fix conflicts ([5604af2](https://github.com/aragon/app-backend/commit/5604af2408fea3b68bb5831c7ed02e73c580a27f))
* fix conflicts ([1f84bd4](https://github.com/aragon/app-backend/commit/1f84bd4b4182acd7580e26029f3854bc423d5546))
* fix conflicts ([94a8f40](https://github.com/aragon/app-backend/commit/94a8f40cd568b8c407e54cf38aea3a5f8ce3527f))
* fix test ([c8aa360](https://github.com/aragon/app-backend/commit/c8aa360da3d6a544ae7682873623914571c5458d))
* fix test ([9c4aafa](https://github.com/aragon/app-backend/commit/9c4aafad1f8ee8a166793cd805f8ae7102f1874a))
* fix test ([26807e0](https://github.com/aragon/app-backend/commit/26807e011d61a962abc1c08aa618e79b42309bdd))
* fix test ([42d21db](https://github.com/aragon/app-backend/commit/42d21dbe0a19ba7791bdfd1b6315b7ba8d9f936a))
* fix the campaign query ([e28dc33](https://github.com/aragon/app-backend/commit/e28dc33a4dcdb19b5c5ff0abfec4053396e6f2f4))
* **governance:** implement updateDaoMetrics method for improved DAO metrics handling ([5acadef](https://github.com/aragon/app-backend/commit/5acadef24d5a77c4086ce7cc180364141929f14c))
* **governance:** refactor governance tests and enhance veLock event handling ([34dc9a5](https://github.com/aragon/app-backend/commit/34dc9a5dd902e3115bd65934cdacf61cfca01a53))
* **governance:** refactor GovernanceVeHandler and enhance VE governance functionality ([a9ffb38](https://github.com/aragon/app-backend/commit/a9ffb386813a37066ea357de1f929d2ace7e0694))
* **governance:** refactor GovernanceVeHandler and enhance VE governance functionality ([41079f7](https://github.com/aragon/app-backend/commit/41079f7cf611f9ab7e5fd3e309a6c2e9e77248d6))
* **governance:** remove unused imports in governance tests for cleaner code ([0043f6b](https://github.com/aragon/app-backend/commit/0043f6bc9f1deb9329fc3a91d84f578bf0b0d24c))
* implement campaign management features including pause, resume, and end functionality ([cc90c57](https://github.com/aragon/app-backend/commit/cc90c57f94699fb9e10e4353ce5fe5f816000516))
* implement countUniqueMembersCount method and corresponding tests ([70aa2de](https://github.com/aragon/app-backend/commit/70aa2deb20cf9d0354ab362f18c3d73ae9ce931d))
* implement countUniqueMembersCount method and corresponding tests ([d103b61](https://github.com/aragon/app-backend/commit/d103b61c30254ff0609cf3ecdc09aee31c8de6ff))
* implement MongoDB retry logic and update error handling in task scheduler ([0f2377d](https://github.com/aragon/app-backend/commit/0f2377db3d3f072c0715df197dbb336acb5e12f9))
* implement safeCommit method for improved transaction handling and error logging ([3c4e318](https://github.com/aragon/app-backend/commit/3c4e318d57d1218e46b4220f95f24f0bf836e396))
* implement safeCommit method for transaction handling and improve error logging ([5971d6a](https://github.com/aragon/app-backend/commit/5971d6a8028a5c2d9c12e2ef5f9f01adee22064e))
* implement user campaign status retrieval and related aggregations ([a13d67c](https://github.com/aragon/app-backend/commit/a13d67c6bdd0c3fd6335aec6dd9cadc9f7f3309c))
* implement veLocker migration with mock data and tests ([23d604b](https://github.com/aragon/app-backend/commit/23d604b9ed912b5d54ca6c3d0e2606a760a5db07))
* increase coverage ([f9e0e0b](https://github.com/aragon/app-backend/commit/f9e0e0bc75bc2baad104b3f661495fc5d7fd5542))
* **indexer:** add campaign strategy support and update plugin enums ([6239d2a](https://github.com/aragon/app-backend/commit/6239d2a9db76b1edf6e4c702e06c87b3c13ca782))
* **lock-manager:** add LockManager and LockToVote event handling ([#785](https://github.com/aragon/app-backend/issues/785)) ([2e0f792](https://github.com/aragon/app-backend/commit/2e0f792c2e2ba657895faaef5beb6b0da26d8c2d))
* **lockManager:** clean up imports in lockManagerHandler, ([c721ead](https://github.com/aragon/app-backend/commit/c721ead92e0a4c58b672dbbdc4c5f5b53c28e7ab))
* lockToVoteMember migration tests and improve error handling ([c814fe3](https://github.com/aragon/app-backend/commit/c814fe3d2b6b34afb3a717c9075df4aa0d816989))
* mig + unit test ([2dc1d1f](https://github.com/aragon/app-backend/commit/2dc1d1f77fd9a2f28567dbe5016131e1b4680e99))
* mig + unit test ([7237a7d](https://github.com/aragon/app-backend/commit/7237a7d091eb8740a92d05e463474b5ee7781154))
* mig + unit test ([98a524b](https://github.com/aragon/app-backend/commit/98a524bf6b5987f1f78dab2ee8fa51146c33847b))
* mig + unit test ([d215f76](https://github.com/aragon/app-backend/commit/d215f767a7fc1d1f47189d203b9167d6dcb22be6))
* mig + unit test ([89c9681](https://github.com/aragon/app-backend/commit/89c96811e4f47b1ab433e97a468899e510347d98))
* mig + unit test ([676536f](https://github.com/aragon/app-backend/commit/676536f7cb80d724e134af4eee56c548baee5c9f))
* mig + unit test ([381a163](https://github.com/aragon/app-backend/commit/381a16369c2900856cd656a76d20a97420710b54))
* mig + unit test ([19ce8bc](https://github.com/aragon/app-backend/commit/19ce8bcbcb2b871bb462cd3afc3768e51148eae8))
* mig + unit test ([9a1124d](https://github.com/aragon/app-backend/commit/9a1124d6305d40bb920e2cda0662673cd0082132))
* migration log process + unit test plugin members ([314dbec](https://github.com/aragon/app-backend/commit/314dbecc8f0bfca5f83e998394fa186ca96bb2ad))
* modify MerkleTreeHelper tests ([201a0ff](https://github.com/aragon/app-backend/commit/201a0ffabadeb7cf8d54244be969000eaa836580))
* optimise blockchainLogCrawler ([b1f8823](https://github.com/aragon/app-backend/commit/b1f8823a80d0445764a26082d5e2679540c50d53))
* optimise blockchainLogCrawler ([99f0a7e](https://github.com/aragon/app-backend/commit/99f0a7eaa11479d4db0bb357576cbaff98f9b014))
* optimise blockchainLogCrawler ([5ef7c81](https://github.com/aragon/app-backend/commit/5ef7c8184d7adaec92dd86b6c5181244f27fd6d5))
* optimise blockchainLogCrawler ([fdf37eb](https://github.com/aragon/app-backend/commit/fdf37eb787c4f84a188be01ab794168c09cd0f00))
* optimise blockchainLogCrawler ([94722e2](https://github.com/aragon/app-backend/commit/94722e2a5321d49e857b175c703289fc626c837e))
* optimise blockchainLogCrawler ([02fd73c](https://github.com/aragon/app-backend/commit/02fd73c0b6360a400750352244e92feadeaca07a))
* optimise blockchainLogCrawler ([0cbfad8](https://github.com/aragon/app-backend/commit/0cbfad812a8e7be21c03cece2af0d76cffbea64f))
* optimise blockchainLogCrawler ([28af5f1](https://github.com/aragon/app-backend/commit/28af5f17da1ed8e18e7c31fd1de7aced9eff3d36))
* optimise blockchainLogCrawler ([e400ea4](https://github.com/aragon/app-backend/commit/e400ea49e2fccf81708ca2defc0dd65ff469ed6d))
* optimise blockchainLogCrawler ([c60c287](https://github.com/aragon/app-backend/commit/c60c287f647a57eae3aa3382064b786ad4e7a245))
* optimise blockchainLogCrawler ([315d083](https://github.com/aragon/app-backend/commit/315d0832a40225f6d02f4eddd853fce9257e98f2))
* optimise blockchainLogCrawler ([52c0291](https://github.com/aragon/app-backend/commit/52c029102ab3cdd285c38a7d1b392917d5050e8b))
* **plugin:** update plugin status check and enhance log parsing for permission events ([c172299](https://github.com/aragon/app-backend/commit/c172299a67d3f6bc5436e01b7f933348d3fc6839))
* prevent duplicate claims by returning early if a claim already exists ([673093c](https://github.com/aragon/app-backend/commit/673093c8c6122c8308cc2470a9ea852521d89063))
* proposal created on spp skip membership gov ([eb09b65](https://github.com/aragon/app-backend/commit/eb09b65abb649822e7702f4c5e0000fefe1c078a))
* **proxy:** add support for fetching implementation address from beacon proxy ([03a522e](https://github.com/aragon/app-backend/commit/03a522e3c7e5ed9d9cd397249c85262ca7d7faf3))
* **proxy:** depth limit and circular reference handling in implementation address resolution ([501c503](https://github.com/aragon/app-backend/commit/501c5033aa54c76d38f13385562bd3b724e9e717))
* **proxy:** implement retry mechanism for fetching storage values ([3f769b0](https://github.com/aragon/app-backend/commit/3f769b0c52f27dc037568eaa7818776be623b9c5))
* **rabbitmq:** increase default timeout for RabbitMQ connection and enhance logging ([f894c63](https://github.com/aragon/app-backend/commit/f894c639d405992462101584086fab22bee1229f))
* refactor campaign parameters to use ICampaignApiParams ([019b7a2](https://github.com/aragon/app-backend/commit/019b7a2be5de454a36bad22b9644628b00fa59e3))
* refactor countUniqueMembers ([b044de9](https://github.com/aragon/app-backend/commit/b044de9d800258f35b69e0c3d2011c29c9df8de3))
* refactor countUniqueMembers ([5cf6fac](https://github.com/aragon/app-backend/commit/5cf6fac8e67b4ced2861ac7f04622b7d892ab07d))
* refactor countUniqueMembers ([f26535a](https://github.com/aragon/app-backend/commit/f26535a5b05a5f22f79dbec22423733f335011c2))
* refactor DaoController to use aggregate queries and add groupByNetwork method ([a964e25](https://github.com/aragon/app-backend/commit/a964e255c21c0c2f36a0ed0d83a2629dcfb06262))
* refactor governances + unit test ([7c21a93](https://github.com/aragon/app-backend/commit/7c21a939799f8697c0339aa716ceaff2b3d876eb))
* refactor governances + unit test ([ac20c6b](https://github.com/aragon/app-backend/commit/ac20c6b5a307e1aacbed4841ab99792d775c0089))
* refactor governances + unit test ([cb5a4e6](https://github.com/aragon/app-backend/commit/cb5a4e6ae60421e3c368a13ab52d7a67541f819b))
* refactor governances + unit test ([62033b0](https://github.com/aragon/app-backend/commit/62033b0de6e9116dd3deaec8931fa505cc4f8b05))
* refactor governances + unit test ([1801dbb](https://github.com/aragon/app-backend/commit/1801dbb313ed98f27448f706f2c77114e2365955))
* refactor governances + unit test ([0d095a6](https://github.com/aragon/app-backend/commit/0d095a666548506bef697b93d0c98735e712056c))
* refactor governances + unit test ([7675d2b](https://github.com/aragon/app-backend/commit/7675d2bfa8f173d8bfe20f274fd4df10d04036f6))
* refactor governances + unit test ([4a7a6c3](https://github.com/aragon/app-backend/commit/4a7a6c33d0647d89bc7e7567d0b0db7a5b82c002))
* refactor governances + unit test ([c8b7bbf](https://github.com/aragon/app-backend/commit/c8b7bbf4a8dcdc341397ba7a003ead210bb3f509))
* refactor MemberController import and improve test readability ([bdef434](https://github.com/aragon/app-backend/commit/bdef434c1604ac0ae7201a62734e635a30f0da34))
* refactor proposal condition address handling in PluginHandler ([9312bb4](https://github.com/aragon/app-backend/commit/9312bb4066e4363d5114b3c533f90d6dbf6c98e9))
* refactor provider to use AlchemyNetwork enum and add chilizMainnet support ([62c5dd9](https://github.com/aragon/app-backend/commit/62c5dd97cbc325ea737973b9714ecc19fee22252))
* refactor provider to use AlchemyNetwork enum and add chilizMainnet support ([b6657ba](https://github.com/aragon/app-backend/commit/b6657ba64e9b5a9d220dacd637d23f83a69fd706))
* refactor provider to use AlchemyNetwork enum and add chilizMainnet support ([a9f23b8](https://github.com/aragon/app-backend/commit/a9f23b88df42807a5b6033df230bcfe5914492cf))
* refactor services to aragon-gateway and update docker configurations ([7333020](https://github.com/aragon/app-backend/commit/7333020cdae34779523f5c8f7539b8263bdaea80))
* refactor services to aragon-gateway and update docker configurations ([77750eb](https://github.com/aragon/app-backend/commit/77750eba08908e71f04488fac7fdbf4abd88cc59))
* refactor tokenMembers tests to directly import mock data ([53faf60](https://github.com/aragon/app-backend/commit/53faf60cfb366bcaff572865b4f17e90769b780a))
* refactor veGov ([98fc565](https://github.com/aragon/app-backend/commit/98fc5656ce689967abf1590be8a42d7b4106247a))
* refine tokenMembers migration logic and enhance unit tests ([4771ed7](https://github.com/aragon/app-backend/commit/4771ed75e9534f2c43bff4ab9ab70cb3da33a54c))
* remove daoAddress assignment from setFields in erc20Governance ([63b4b33](https://github.com/aragon/app-backend/commit/63b4b33dfb3a4926e13dd4ffd862741a0ffc9d30))
* remove totalClaimed from PayoutClaimed event and related handler ([883c0ab](https://github.com/aragon/app-backend/commit/883c0abfb7914546ca490734d12de195e62f27e0))
* remove unnecessary whitespace in uploadMembersList test suite ([48d1097](https://github.com/aragon/app-backend/commit/48d1097d8dc80ea7ae2b9b2e2ef94dd8f22e733b))
* remove unused SelectorPermission type and clean up IMongoModel interface ([ceaad27](https://github.com/aragon/app-backend/commit/ceaad27e047dd7d3603ea8ff3f3fd9fa48054a12))
* rename LockManagerMember to LockToVoteMember and update related logic ([1f4854c](https://github.com/aragon/app-backend/commit/1f4854c5639320b25f931005499b2d6da10b9e0b))
* rename LockManagerMember to LockToVoteMember and update related logic ([9f84ffb](https://github.com/aragon/app-backend/commit/9f84ffbcd2247f2fb0f76481cb89d122446c7e09))
* rename member governance files and update integration test descriptions for clarity ([4d246f0](https://github.com/aragon/app-backend/commit/4d246f0ffa73dddd0243f3d7e6dd42e4ea566719))
* rename member governance files and update integration test descriptions for clarity ([efbe98a](https://github.com/aragon/app-backend/commit/efbe98ab04e22581309341f02e88358e7418b4d9))
* rm daomembermapping ([458c57c](https://github.com/aragon/app-backend/commit/458c57cfca0426f512e36c3733e0cfb60d0d20dd))
* rm tokenGovernance ([dc3f03f](https://github.com/aragon/app-backend/commit/dc3f03f8f077c683020b5dbc729040ace1f59076))
* setup models, erc20gov, proxyMember ([6b9fcbc](https://github.com/aragon/app-backend/commit/6b9fcbcbaa269e21cbaf994ff557ab1a7aa20a2d))
* simplify query structure and improve readability in dao.spec.ts and daos.ts ([4505fc8](https://github.com/aragon/app-backend/commit/4505fc8b33659ac1cb41566844e2f1f907263e0b))
* skip long running test ([17d59a0](https://github.com/aragon/app-backend/commit/17d59a0da4ac657a402ce0352cda340f195a7398))
* skip long running test ([7bf2ab9](https://github.com/aragon/app-backend/commit/7bf2ab9954b7a4436fb79b56b13ce1016c4741f4))
* skip long running test ([af181ce](https://github.com/aragon/app-backend/commit/af181cee558f67302b7e1d5834a8cf377e027e55))
* skip long running test ([b2cc766](https://github.com/aragon/app-backend/commit/b2cc766ef74737a44375d7b98048e265b5fed163))
* skip unecessary test ([7de8119](https://github.com/aragon/app-backend/commit/7de811910e7866aa8f5ea8988e718d8d7577516a))
* skip unecessary test ([894f756](https://github.com/aragon/app-backend/commit/894f7560cca68b89f40a901904b0cb9babc57bdf))
* skip unecessary test ([5675340](https://github.com/aragon/app-backend/commit/567534003cbeb892e960f499dfb7c7f30d449353))
* **test.config:** add error handling for unhandled promise rejections and uncaught exceptions ([1f32d94](https://github.com/aragon/app-backend/commit/1f32d94652069f8492a4e02a905349872f519829))
* **test.config:** add error handling for unhandled promise rejections and uncaught exceptions ([05d6988](https://github.com/aragon/app-backend/commit/05d69882ec907418550a0ba374d555450c637415))
* **test.config:** revert ([c11c04a](https://github.com/aragon/app-backend/commit/c11c04a535545dfddd51eac7cf811de7e97bfff8))
* **tests:** add error handling tests for campaign events ([d1e4146](https://github.com/aragon/app-backend/commit/d1e4146c058d8975cf7da17ecd9e643bdadffa4e))
* **tests:** add error handling tests for campaign events ([f67743a](https://github.com/aragon/app-backend/commit/f67743a5dc4f6f4eb70fc71ae84e3b7c432d513c))
* **tests:** add error handling tests for campaign events ([98fb3f2](https://github.com/aragon/app-backend/commit/98fb3f237e14efb352b759edcabb9b65dd8b232b))
* **tests:** add error logging for RabbitMQ sendMessage failure ([df67f5a](https://github.com/aragon/app-backend/commit/df67f5acaf6c59d9121534fe770b87fb82b8107e))
* **tests:** add error logging for RabbitMQ sendMessage failure ([f0bdb03](https://github.com/aragon/app-backend/commit/f0bdb03edc0e5f8108f49f79e0140d2a102647e8))
* **tests:** add error logging for RabbitMQ sendMessage failure ([565eeb1](https://github.com/aragon/app-backend/commit/565eeb1809992eac74b88da889fb3eecc5d43933))
* **tests:** add error logging for RabbitMQ sendMessage failure ([1f8ec49](https://github.com/aragon/app-backend/commit/1f8ec4910ef3b366532a6b3a6e4d8c167e46a5dc))
* **tests:** coverage ([a0bf36a](https://github.com/aragon/app-backend/commit/a0bf36a4a55deca53ef844baabe2b6c1c4eeeeb1))
* **tests:** coverage ([9299b0b](https://github.com/aragon/app-backend/commit/9299b0bee1d58cd0ddd88f9fd84c814cda962e80))
* unit test ([91c04a9](https://github.com/aragon/app-backend/commit/91c04a9bc7396626f318762cc2ed1753fb5d805d))
* unit test ([759ca54](https://github.com/aragon/app-backend/commit/759ca54fb596a5beaa3f79cf00653e2049eb7ec3))
* unit test ([492758f](https://github.com/aragon/app-backend/commit/492758fa34b0c0f1baf5f582f451a849757892f6))
* unit test ([b41f742](https://github.com/aragon/app-backend/commit/b41f74216e67b076e124f6b8d699f0155bffbdff))
* unit test ([861ada4](https://github.com/aragon/app-backend/commit/861ada4c3435fd1fedfe73d7caff3ddadc9ffba9))
* unit test ([2faa4f3](https://github.com/aragon/app-backend/commit/2faa4f32982b80187e325dd979df2dc5b0a87034))
* unit test ([fcfa2f7](https://github.com/aragon/app-backend/commit/fcfa2f74130131628410f18b748c0058da82e1a5))
* unit test ([24a93dc](https://github.com/aragon/app-backend/commit/24a93dc07ab3b302d586047cc15100a0c45ab8cf))
* unit test ([92c2fe3](https://github.com/aragon/app-backend/commit/92c2fe3767a25084dc6e0560a545f0153dd4463e))
* unit test ([752e7e3](https://github.com/aragon/app-backend/commit/752e7e360db39b90d116f1bdf752ee9ba9245aaa))
* unit test ([6656052](https://github.com/aragon/app-backend/commit/6656052d729efbe49914e34c6bc12230bc27491b))
* unit test ([766987c](https://github.com/aragon/app-backend/commit/766987c3cb16960ce0cae14e4a2f3049609da94a))
* unit test ([954d30c](https://github.com/aragon/app-backend/commit/954d30ca6c45752c5350667f0860934261a5f09d))
* unit test ([7f5af9a](https://github.com/aragon/app-backend/commit/7f5af9a33e1b1a6aa72966033a481113b49fb222))
* unit test ([0ad77e6](https://github.com/aragon/app-backend/commit/0ad77e65b8b858e3de19c545ff926c6be58c70c7))
* unit test ([2ad8373](https://github.com/aragon/app-backend/commit/2ad837379c76528fdc87469ade23e31daae830e6))
* unit test ([31b8c0d](https://github.com/aragon/app-backend/commit/31b8c0d9e7eb321c5f185218b8bbbf5a45b335e4))
* unit test ([601dc35](https://github.com/aragon/app-backend/commit/601dc35eb7defab67a6d27e51e23cdcff81caecf))
* unit test ([1a50d68](https://github.com/aragon/app-backend/commit/1a50d68c2870d9bae08882a4c13a4e526d74680f))
* unit test ([4356894](https://github.com/aragon/app-backend/commit/43568943bbca5ac4d33bb9f5444fe3fed843f226))
* unit test ([aa0cc76](https://github.com/aragon/app-backend/commit/aa0cc76baf60949b02fb9fff64dc69059e3b45b5))
* unit test ([158b5ed](https://github.com/aragon/app-backend/commit/158b5ed8d924e9000905e0d887847a1b5511d571))
* unit test ([a5c6f92](https://github.com/aragon/app-backend/commit/a5c6f92cfecd0e2f5549698a35ba8375cc1508ea))
* unit test ([140455c](https://github.com/aragon/app-backend/commit/140455c28716a1aae251a0aec83d93287a9bf601))
* unit test ([bdd4a38](https://github.com/aragon/app-backend/commit/bdd4a386db61982d7ad93a8aed7f47acf4fc313f))
* unit test ([f92d0ea](https://github.com/aragon/app-backend/commit/f92d0eabd28de5f8e95fca39e818880d821104d3))
* unit test ([3f93833](https://github.com/aragon/app-backend/commit/3f9383304920cb9d9018583dab29631161b900a8))
* unit test coverage ([2715416](https://github.com/aragon/app-backend/commit/27154162bc26ee41dcb48ad9246e6d2df0553f23))
* unit test coverage ([f17e765](https://github.com/aragon/app-backend/commit/f17e765fb950a7877fe77f902dad65d062689043))
* unit test coverage ([b5442cb](https://github.com/aragon/app-backend/commit/b5442cb9d348d443937838bccc27bc48ba1d58c3))
* unit test coverage ([8d67d9d](https://github.com/aragon/app-backend/commit/8d67d9d64c867d8befd3c43e1f7ed0ba7c7d42de))
* unit test coverage ([7db3610](https://github.com/aragon/app-backend/commit/7db3610c98a6474ab071eda57cb9f5c4892bd961))
* unit test coverage ([82500bb](https://github.com/aragon/app-backend/commit/82500bbc7d4db7aa7eee1e3bfd34ffaa80edd677))
* unit test coverage ([2563e5f](https://github.com/aragon/app-backend/commit/2563e5fe6fc322d71fe9ee108cef1d0b9207a0ca))
* unit test coverage ([8d8b6a9](https://github.com/aragon/app-backend/commit/8d8b6a92e9e7ba615a5752ccf1cb727d55962e2b))
* unit test coverage ([ef2ef56](https://github.com/aragon/app-backend/commit/ef2ef56828bb5e9574c42ec9d8fa9ddf53548def))
* unit test coverage ([3dfa064](https://github.com/aragon/app-backend/commit/3dfa064e7c7ae90fc6bb10a9572bfac4577e0322))
* unit test coverage ([c1a7602](https://github.com/aragon/app-backend/commit/c1a7602e965d125b2b31ae4459450cfad6f873eb))
* unit test coverage ([e9878d9](https://github.com/aragon/app-backend/commit/e9878d9aad52028cbe97190427321ae9b5e3e015))
* unit test coverage ([5d49d84](https://github.com/aragon/app-backend/commit/5d49d840c673c0549d87093957cc3b0b2e056647))
* unit test coverage ([8219338](https://github.com/aragon/app-backend/commit/82193380cb80a6a516ae936efc74bd3721169287))
* unit test coverage ([57b0fcf](https://github.com/aragon/app-backend/commit/57b0fcf634f8456de50a416d86ca9155ed448e06))
* unit test coverage ([853d91f](https://github.com/aragon/app-backend/commit/853d91fbfe66511e4e72d942a252e45ea2b83f22))
* unit test coverage ([50bf6a8](https://github.com/aragon/app-backend/commit/50bf6a8e38a5721b4cf9cc62f56f8dadf7b9ab61))
* unit test coverage ([62fb003](https://github.com/aragon/app-backend/commit/62fb003e9a52333f89a3333d4156340fa1102bbb))
* unit test coverage ([6f83be2](https://github.com/aragon/app-backend/commit/6f83be2bf1a3593e7026118d5f44d5e1aff1da86))
* unit test coverage ([22e5c1b](https://github.com/aragon/app-backend/commit/22e5c1b6d43c7683eb58a75f266f979c6dfe9fea))
* unit test coverage ([aa61208](https://github.com/aragon/app-backend/commit/aa612087042d567709165ba9b65c0bdd6b2ae10e))
* unit test coverage ([06eace2](https://github.com/aragon/app-backend/commit/06eace25e75e276f7a88dd4fc96b40d8483c70aa))
* update campaign query to filter out campaigns without user rewards ([104693b](https://github.com/aragon/app-backend/commit/104693bc442d77298e7f54d83dbca83d93594478))
* update capital distribution tests and enhance plugin metadata handling ([321b894](https://github.com/aragon/app-backend/commit/321b894ab31175b5642f797fb84880c7f2d0ac5f))
* update capital distribution tests and enhance plugin metadata handling ([087336e](https://github.com/aragon/app-backend/commit/087336e1c63be013ce2c6eadb7ea22ba9bf4c4ac))
* update collection names in plugin members and transaction files ([34ad830](https://github.com/aragon/app-backend/commit/34ad8300884734990d241d36842ad919dd407dc0))
* update collection names in plugin members and transaction files ([f6db169](https://github.com/aragon/app-backend/commit/f6db1698a72276251bc0e3b0354b1de0b86c2a53))
* update DaoMetrics to use correct model methods for counting unique members and voters ([4344e49](https://github.com/aragon/app-backend/commit/4344e495cdd402212dfbe657c2c0a752d28edfcc))
* update DaoMetrics to use correct model methods for counting unique members and voters ([f1b8f4f](https://github.com/aragon/app-backend/commit/f1b8f4f7058321ab9021144a3f54d2ca1c058ca1))
* update error handling and add tokenAddress parameter in settings ([899eae5](https://github.com/aragon/app-backend/commit/899eae58944dbc6abb90914721e7b5871e0b4220))
* update getUserLockedBalance to return null and adjust related tests ([f34dc36](https://github.com/aragon/app-backend/commit/f34dc36b1be279b261801128fde14505312ae62b))
* update lockToVote to use proposalCreationConditionAddress ([7a61bd5](https://github.com/aragon/app-backend/commit/7a61bd5755cd55d6c9ce0e38a7a0be7753faf5f7))
* update lockToVoteHelper ([47ae092](https://github.com/aragon/app-backend/commit/47ae092418dfe2c88d9979149c1b6becf0852422))
* update lockToVoteHelper ([05ade1e](https://github.com/aragon/app-backend/commit/05ade1e71d6689aff54b9b71b107b50476f85c34))
* update lockToVoteHelper ([bedf24e](https://github.com/aragon/app-backend/commit/bedf24e841384ad49c42adb06a12783624f89946))
* update logger levels and improve governance instance creation ([137759c](https://github.com/aragon/app-backend/commit/137759c7ab8d0674c5be794cef665663e68845a5))
* update memberInfo tests to use proposalCreationConditionAddress ([28ef887](https://github.com/aragon/app-backend/commit/28ef8870ee0863b5dcac5fdeca469de4adb9dd51))
* update memberInfo tests to use proposalCreationConditionAddress ([e6c0803](https://github.com/aragon/app-backend/commit/e6c0803d9f4af3caeccfaed9aef4fd22e0cb086c))
* update tests ([3824c91](https://github.com/aragon/app-backend/commit/3824c91a96c7ca87991adf6e815411e7ed8680d9))
* update tests ([6f01cb8](https://github.com/aragon/app-backend/commit/6f01cb8d8f5e5b66bf4c678cdac6e30263d9147c))
* update tests ([bd44826](https://github.com/aragon/app-backend/commit/bd44826e3e3c1f9f536c835d11247bf0a4324a21))
* update tokenMembers migration to utilize mock data and count unique members ([197c8fc](https://github.com/aragon/app-backend/commit/197c8fcf2cad53786ab1cce85e15cc73642dd6c6))
* veGov ([0691b10](https://github.com/aragon/app-backend/commit/0691b107d8c998ea9473d3cf614c7034ebb7f5cd))
* whitelist error ([fafce45](https://github.com/aragon/app-backend/commit/fafce4550cd2ddceef08c7ed40cadb6f50635ff7))

# [0.9.0](https://github.com/aragon/app-backend/compare/v0.8.0...v0.9.0) (2025-09-10)


### Features

* **daoTransactions:** standardize parameter naming to daoAddress in messaging ([785cd0d](https://github.com/aragon/app-backend/commit/785cd0d73fdbb36a8c37829a783c742a2fdd5dc1))

# [0.8.0](https://github.com/aragon/app-backend/compare/v0.7.0...v0.8.0) (2025-08-22)


### Bug Fixes

* **blockchainLogCrawler:** improve error logging for unparsed events with config ([#793](https://github.com/aragon/app-backend/issues/793)) ([67e0145](https://github.com/aragon/app-backend/commit/67e01450184d954e94ef87d56c6a1218d8c20d0a))
* **goveranceErc20:** remove unused stubConfigState definition in tests ([687e54c](https://github.com/aragon/app-backend/commit/687e54c6580c3099b86f1da78c65f7b1bea10175))
* **governanceErc20:** enhance getPastTotalSupply to support clock mode and timestamp ([3d00098](https://github.com/aragon/app-backend/commit/3d00098ececd33de6e57ad2ebe8ce2d78e03d9ac))
* **governanceErc20:** refactor getPastTotalSupply to use object destructuring for parameters ([13ec4d2](https://github.com/aragon/app-backend/commit/13ec4d205f8de87ff870e1a727ada500c7386a4d))
* **governanceErc20:** remove unused stubConfigState from tests ([9bd7a70](https://github.com/aragon/app-backend/commit/9bd7a70ea1c1a9557390cd6920da2cab9765b9ee))
* **governance:** handle self-delegation case in token delegation logic ([#772](https://github.com/aragon/app-backend/issues/772)) ([501bbeb](https://github.com/aragon/app-backend/commit/501bbeb8462a922e48e2e81913591b35719a77fb))
* **netspec:** handle optional chaining for tags in Natspec details ([f344862](https://github.com/aragon/app-backend/commit/f34486275d99af27271f09b1e2ef08c8bbb2aac0))
* **netspec:** handle optional chaining for tags in Natspec details ([4b79382](https://github.com/aragon/app-backend/commit/4b793826d56c9b7879478d0b702a1222606b37ce))
* **permissionHandler:** wrong params being passed on the existingLog ([0aff505](https://github.com/aragon/app-backend/commit/0aff505afe5de79ad493519f3094cb6410a90d4f))
* **permissionHandler:** wrong params being passed on the existingLog ([03693cc](https://github.com/aragon/app-backend/commit/03693cca2ecad07d84bfb76af18ac17b949e8b89))
* **proposalHandler:** update pastTotalSupplyStub arguments to use object structure for clock mode ([65038d6](https://github.com/aragon/app-backend/commit/65038d6144ab5e719f46c176a55523ca2ff0063e))
* **syncProposals:** refactor pastTotalSupply retrieval to use object destructuring ([87896d0](https://github.com/aragon/app-backend/commit/87896d03b539b5b1fb2d35b4886fc65f4a0f01f2))
* **utils:** increase default timeout to 60 seconds in options ([#773](https://github.com/aragon/app-backend/issues/773)) ([897125f](https://github.com/aragon/app-backend/commit/897125f090f8baf2f0aaf38ff6f8e78b75234d4c))
* **veToken:** maintain token IDs list in memberBalance during delegation ([#759](https://github.com/aragon/app-backend/issues/759)) ([51e7806](https://github.com/aragon/app-backend/commit/51e7806ac8417cf92b339d94320a6b2ea9409fb1))


### Features

* aragon requeue & historical sync end flag ([#769](https://github.com/aragon/app-backend/issues/769)) ([f3c6202](https://github.com/aragon/app-backend/commit/f3c6202d675847774e447e872721e19f0d435829))
* **aragonReQueue:** refactor service parsing and requeue logic for plugins and tokens ([8fb493d](https://github.com/aragon/app-backend/commit/8fb493df79dc7da9eda5aab241fc9ea6b2aab1b1))
* **aragonReQueue:** refactor service parsing and requeue logic for plugins and tokens ([981568b](https://github.com/aragon/app-backend/commit/981568be4375c96bb74e5380cef14c060faba022))
* **aragonReQueue:** refactor service parsing and requeue logic for plugins and tokens ([ebddc48](https://github.com/aragon/app-backend/commit/ebddc487f3975af0dd15ad63d9576386867b3b61))
* **blockchainLogCrawler:** improve event parsing by filtering ABI fragments ([2add82f](https://github.com/aragon/app-backend/commit/2add82fcf386981e973d06c78b58ab47261aecfc))
* **blockchainLogCrawler:** update ABI structure in event mock settings ([31c9d94](https://github.com/aragon/app-backend/commit/31c9d94f1389a1c98d724750c9889c17c5b3d449))
* **blockchainLogCrawler:** update type annotation for ABI fragment lookup ([316e243](https://github.com/aragon/app-backend/commit/316e243564edc5059576d15d30fc7490ef8528c1))
* **chiliz:** fix test in chiliz ([6e473f5](https://github.com/aragon/app-backend/commit/6e473f5b917bab4c10e3303ddb124f5fb5c25dbe))
* **chiliz:** use configurable API URL for Chiliz RPC calls ([ad58af0](https://github.com/aragon/app-backend/commit/ad58af07da94197279cb73029e798b8416e751f4))
* config indexer explained ([628b1c5](https://github.com/aragon/app-backend/commit/628b1c5c42cd69612b5915ee8e141dc2677c00d0))
* **contractInfo:** add parseSignature method for decoding contract actions ([#767](https://github.com/aragon/app-backend/issues/767)) ([96a804d](https://github.com/aragon/app-backend/commit/96a804d284bff3d809fec669624144e84644b2a9))
* **docker:** upgrade MongoDB version to 8.0 and update dependencies in package.json ([#780](https://github.com/aragon/app-backend/issues/780)) ([973f087](https://github.com/aragon/app-backend/commit/973f087b70a910c7539801f1e6356363f8e6df6c))
* **evmExplorer:** implement fallback logic for fetching contract creation and source code ([#761](https://github.com/aragon/app-backend/issues/761)) ([dff1eec](https://github.com/aragon/app-backend/commit/dff1eec78e5cafe42a7b9877cf45e5cac26f6d8a))
* fix logService ([8ef1024](https://github.com/aragon/app-backend/commit/8ef10247ee6927d9aea32402c7bb0b1eb58752f0))
* fix logService ([f7fd6dd](https://github.com/aragon/app-backend/commit/f7fd6dd1fa92b17bd42e36a3f4bd91456c902be9))
* **governance:** refactor clock mode handling in token and ve token name and symbol ([#775](https://github.com/aragon/app-backend/issues/775)) ([d7bf15e](https://github.com/aragon/app-backend/commit/d7bf15ee6c28f594a94fd503839a38802eaffd71))
* integ test wip ([e1a3aff](https://github.com/aragon/app-backend/commit/e1a3affc107b68382a912c6cca52b1398d5b5af0))
* integrate latest development + main changes ([36b3600](https://github.com/aragon/app-backend/commit/36b36006b2984693285d77c92a2c9c140c2326c4))
* logz errors (fix decodeAction missing networks, rm transferHandler, member of dao) ([#791](https://github.com/aragon/app-backend/issues/791)) ([5671767](https://github.com/aragon/app-backend/commit/56717678e5f1970d9208ba16f927d41669fd2d7d))
* **memberInfo:** update balance check in proposal creation logic ([dd4e692](https://github.com/aragon/app-backend/commit/dd4e69206ad3ca61d40da066a656b7dc7d00e0c3))
* **memberInfo:** update token voting logic to include balance check ([693b2e8](https://github.com/aragon/app-backend/commit/693b2e8e9c13cf17a683e8214d61616526a63608))
* mig rm transfers ([#801](https://github.com/aragon/app-backend/issues/801)) ([3c9ad4c](https://github.com/aragon/app-backend/commit/3c9ad4cbc741215e7e3405f94af0a8142098316e))
* mongodb sync ([#774](https://github.com/aragon/app-backend/issues/774)) ([63786a5](https://github.com/aragon/app-backend/commit/63786a5eb4fff8edc8dbae5dd90912f8599bbd2d))
* optimise topic hash ([961f577](https://github.com/aragon/app-backend/commit/961f577731c5aab6612716866f6891c1aa0fb01c))
* optimise topic hash ([d0f10e5](https://github.com/aragon/app-backend/commit/d0f10e50d23c1619571d4ce988ff80d1535aed83))
* optimise topic hash ([1221e6b](https://github.com/aragon/app-backend/commit/1221e6ba0182aecce7488eaac2af022d0afcb998))
* **proposal:** add plugin interface type lookup and field population ([309db0b](https://github.com/aragon/app-backend/commit/309db0be186d265f966a35e9172e5abf0ce4a1d9))
* replace configIndexer + unit test ([#788](https://github.com/aragon/app-backend/issues/788)) ([c96b03d](https://github.com/aragon/app-backend/commit/c96b03d132b109820dda862c16b85ad00f3c8d77))
* replace memberMetrics to metrics ([#771](https://github.com/aragon/app-backend/issues/771)) ([31da01a](https://github.com/aragon/app-backend/commit/31da01a2b727c0778ff315a14e59b1c7d498b819))
* revert ([#766](https://github.com/aragon/app-backend/issues/766)) ([30d855a](https://github.com/aragon/app-backend/commit/30d855a731f0575f6a0fa0f8593cee58aba58d47))
* rm tokenHolderSync and dead code ([#798](https://github.com/aragon/app-backend/issues/798)) ([ba46153](https://github.com/aragon/app-backend/commit/ba4615373071e071246d7ca2c441bd820a0c12fa))
* rm tokenHolderSync and dead code ([#798](https://github.com/aragon/app-backend/issues/798)) ([#799](https://github.com/aragon/app-backend/issues/799)) ([8e574d2](https://github.com/aragon/app-backend/commit/8e574d2ab1d74b9cc4d78b9f9c359bf9ddf4a2c1)), closes [#800](https://github.com/aragon/app-backend/issues/800)
* **staging:** release  ([#782](https://github.com/aragon/app-backend/issues/782)) ([5760142](https://github.com/aragon/app-backend/commit/5760142f890af9ea07f689b7a09d2173980b5efc)), closes [#752](https://github.com/aragon/app-backend/issues/752) [#751](https://github.com/aragon/app-backend/issues/751)
* **token:** add getTokenStats endpoint and integrate token holder count fetching ([142094a](https://github.com/aragon/app-backend/commit/142094acfc760448a533c1b590762548ddefa708))
* **token:** linking of existing token holders to plugins and mark it as sync on configIndexer ([326256e](https://github.com/aragon/app-backend/commit/326256ea31c42f8d80e1fe69af5a1f668f34effa))
* tokenVoting escrowAdapter ([2b8889d](https://github.com/aragon/app-backend/commit/2b8889d74837bd6a176bb542a33cd3dd60bde754))
* unit test migration ([ece5dfa](https://github.com/aragon/app-backend/commit/ece5dfa0bb712c58519e33a209ee5d57854e7836))
* unit test migration ([2ef21ef](https://github.com/aragon/app-backend/commit/2ef21ef77074ca9c50383f9493a1680602f62916))
* unit test migration ([19860db](https://github.com/aragon/app-backend/commit/19860db8df1746b7a561a326d4bc35b2c45d212e))
* **zksync:** add test for contract creation fetching on zkSync network ([b695a48](https://github.com/aragon/app-backend/commit/b695a489f25224bc34dd56fd69b3135a16ec9bae))
* **zksync:** enhance contract source code fetching for ZkSync networks ([3cbfe83](https://github.com/aragon/app-backend/commit/3cbfe83a7990e04b92933fd3a99b6f3d6cc1e423))

# [0.7.0](https://github.com/aragon/app-backend/compare/v0.6.0...v0.7.0) (2025-07-07)


### Bug Fixes

* **blockNumber:** improve getChainAdjustedBlockNumber for Arbitrum and Cron Network ([5e09fba](https://github.com/aragon/app-backend/commit/5e09fba0ef1fd765750be6b1a6be601ea10d7872))
* **common:** reduce pooling interval for mainnet configuration ([15041a8](https://github.com/aragon/app-backend/commit/15041a8b7ce31490bcfb0a787851aabf5fe497fe))
* **conflict:** fix dev ([5e6a65e](https://github.com/aragon/app-backend/commit/5e6a65ef161be44c91169e8cfa9dc299b0dd6322))
* **dao:** add proposalId to daoTransactions processing ([41363be](https://github.com/aragon/app-backend/commit/41363be8e031b967dcac3011752f6b7db26504cd))
* **memberBalance:** fixed the aggregation query where it was trying to sort on the string field ([1d0ef98](https://github.com/aragon/app-backend/commit/1d0ef984a63fa27b544335762fd3caf3d5cca8a1))
* **memberBalance:** fixed the aggregation query where it was trying to sort on the string field ([1a65cf6](https://github.com/aragon/app-backend/commit/1a65cf68bb442812140b20c32165b543dba751e6))
* **queue:** lint:Fix ([0d67ed5](https://github.com/aragon/app-backend/commit/0d67ed5dcf8c66139b017cebc002f2d0ec568512))
* **queue:** update proposal actions recalculation message and handle RabbitMQ errors ([c52be9d](https://github.com/aragon/app-backend/commit/c52be9d21dcd399a31167731d4dc3bd839e9df02))
* **rate-limiting:** improve handling of rate limit errors in blockchain log crawler ([7b9a8e1](https://github.com/aragon/app-backend/commit/7b9a8e1091675c91348a97695cf127b27e9e5878))
* **spp:** fix of parent proposals during any error on spp pair ([#703](https://github.com/aragon/app-backend/issues/703)) ([6bdbf79](https://github.com/aragon/app-backend/commit/6bdbf7994fb742ed0f682c2d27d9b424b5ac1e49))
* **taskScheduler:** improve task management and error handling in Task Scheduler ([#708](https://github.com/aragon/app-backend/issues/708)) ([641e358](https://github.com/aragon/app-backend/commit/641e358b10daa3cdc8fdeeb088f84f7c41bc9e95))
* **tests:** remove unused session variable from proxyMember tests ([cb390d0](https://github.com/aragon/app-backend/commit/cb390d011a4718c94485cefc114b8e43ecfad4e2))
* **tests:** remove unused session variable from proxyMember tests ([4c52b1f](https://github.com/aragon/app-backend/commit/4c52b1fba28958b875a02a79c2cbf9755e8da662))
* **tests:** update address references in proxyMember tests to valid Ethereum checksum addresses ([72f49fa](https://github.com/aragon/app-backend/commit/72f49faee278703cf751902ee184d0ca88585ec2))
* **tests:** update address references in proxyMember tests to valid Ethereum checksum addresses ([15440f8](https://github.com/aragon/app-backend/commit/15440f85dc2bd69cb70b24181d738f61092ae1fd))
* **test:** update block-scout and chiliz-provider tests with specific valid addresses ([72ac802](https://github.com/aragon/app-backend/commit/72ac802a63defaf8ccee8f453abebce83bef3a68))
* **test:** update block-scout and chiliz-provider tests with specific valid addresses ([329ca5e](https://github.com/aragon/app-backend/commit/329ca5e4e90cbd1649e913ae945822429fc47708))
* **votingPower:** Fetching voting power with batch request with block (timestamp/number) and retry logic until we have value.  ([#667](https://github.com/aragon/app-backend/issues/667)) ([7034822](https://github.com/aragon/app-backend/commit/703482231e1eeb35cac8c2eeba22d0a64cb58fff))


### Features

* add pm2 deployment ([2bc0587](https://github.com/aragon/app-backend/commit/2bc05879d961d2ddb7d73cf2f6fbce195344f82b))
* **cornProvider:** add fetchContractCreation method and corresponding tests ([9a9874d](https://github.com/aragon/app-backend/commit/9a9874d2fdd45d26e9280d7b366a5d6601d11133))
* **dao:** add networks query param to getDaoByMemberAddress ([#670](https://github.com/aragon/app-backend/issues/670)) ([5ef11cb](https://github.com/aragon/app-backend/commit/5ef11cb66d3ff762f31390d67dd8125b19c50029))
* db indexing ([892bdab](https://github.com/aragon/app-backend/commit/892bdabf8ad1a0e14846b3920ce09f6c2fe47505))
* db indexing ([#695](https://github.com/aragon/app-backend/issues/695)) ([8c1d722](https://github.com/aragon/app-backend/commit/8c1d722441ef42469e01e9365cfa1e97f0e241ec))
* decode action set to true only when action.length > 0 ([#704](https://github.com/aragon/app-backend/issues/704)) ([9be21dc](https://github.com/aragon/app-backend/commit/9be21dc27d120e5d2924f1e13dca4387aa1e45fe))
* disable pm2 deployment ([82e42ee](https://github.com/aragon/app-backend/commit/82e42ee9e8e7abe924c116d6073c56442e64e066))
* disable pm2 deployment ([1e69975](https://github.com/aragon/app-backend/commit/1e6997562f88d29c2f5ad453870150ceb79d049b))
* fix category on chiliz transfer ([edbb829](https://github.com/aragon/app-backend/commit/edbb8290d3de257e782593db459860f56d2e79ed))
* fix conflicts ([1b42b95](https://github.com/aragon/app-backend/commit/1b42b95273869ec7e1c801b82cd75099fd5e7d66))
* fix conflicts ([75dd221](https://github.com/aragon/app-backend/commit/75dd221163a7f81a2dbdc0d9a6a3efb0c0bd6459))
* **governance:** enhance deposit and withdraw handling locks and DAO membership ([#706](https://github.com/aragon/app-backend/issues/706)) ([e2b3017](https://github.com/aragon/app-backend/commit/e2b301783dae5357784635ac658e4e583414845e))
* **governance:** enhance deposit and withdraw handling locks and DAO membership ([#706](https://github.com/aragon/app-backend/issues/706)) ([8e794bd](https://github.com/aragon/app-backend/commit/8e794bd12d4f2b73fc2520575eb77a1645d6afbc))
* handle unsupported internal transfer on proposal executed ([#684](https://github.com/aragon/app-backend/issues/684)) ([5d4b48f](https://github.com/aragon/app-backend/commit/5d4b48f47c3578ce1f9b1b24ff986b6549d08e3e))
* handle veGovernance on multiple plugins ([#705](https://github.com/aragon/app-backend/issues/705)) ([3333877](https://github.com/aragon/app-backend/commit/3333877dd718bb4932d02e48d0c664c0c6e64252))
* handle veGovernance on multiple plugins ([#705](https://github.com/aragon/app-backend/issues/705)) ([d5ffe95](https://github.com/aragon/app-backend/commit/d5ffe958a9645a79200ad8ad1482d1a8348efe8e))
* koa router versioning + unit test  ([#687](https://github.com/aragon/app-backend/issues/687)) ([2ed932c](https://github.com/aragon/app-backend/commit/2ed932c7ecca5393e65264ad27fe91422c988ba3))
* mig create internal transactions ([#690](https://github.com/aragon/app-backend/issues/690)) ([8f01de7](https://github.com/aragon/app-backend/commit/8f01de7375c4617edd7f9d0021e4c301465d2e4b))
* migration ([da1fea8](https://github.com/aragon/app-backend/commit/da1fea8f49705ee217d1abc844dcd65523914096))
* migration ([16dc42f](https://github.com/aragon/app-backend/commit/16dc42f120f37872022bab5567decb799e146f5f))
* **proposalHandler:** enhance pairSppProposals to handle sub-proposals and error cases ([#678](https://github.com/aragon/app-backend/issues/678)) ([c0b49ce](https://github.com/aragon/app-backend/commit/c0b49cea38ceb702519b76dc26ec7a202ea60c98))
* **proxyContract:** storageAt and storage methods available one of them on some cases ([f81fb0b](https://github.com/aragon/app-backend/commit/f81fb0b23cc4641351e601259cf625dd7c039dcc))
* **proxyContract:** storageAt and storage methods available one of them on some cases ([fb4c281](https://github.com/aragon/app-backend/commit/fb4c28165315db2d040f8ebeb7109fc1669f63b4))
* rm internal transaction from chiliz, peaq, blockscout, alchemy ([#733](https://github.com/aragon/app-backend/issues/733)) ([dc052c5](https://github.com/aragon/app-backend/commit/dc052c56a262099859dabd91bcd47d8ec1013a13))
* **routescan:** add RouteScan API integration and CornProvider module ([30bb5a2](https://github.com/aragon/app-backend/commit/30bb5a26390344bd48c5aba6459fefe525d21b0d))
* skip transfer events for tokens with >10,000 holders ([#709](https://github.com/aragon/app-backend/issues/709)) ([f22a819](https://github.com/aragon/app-backend/commit/f22a81996887cdf01c2874261a2bfe9cd8abba9f))
* skip transfer events for tokens with >10,000 holders ([#709](https://github.com/aragon/app-backend/issues/709)) ([a370e7c](https://github.com/aragon/app-backend/commit/a370e7c416f5d6dd2ecc18bdb8854e25a5dc510f))
* spp pair proposal wrong try catch ([#702](https://github.com/aragon/app-backend/issues/702)) ([e9eeaaa](https://github.com/aragon/app-backend/commit/e9eeaaa583942521a86750a87f4472169ad23fa0))
* transaction indexing ([#674](https://github.com/aragon/app-backend/issues/674)) ([cae871e](https://github.com/aragon/app-backend/commit/cae871eb93f9a98cd6121504f8f44c60a889bc2d))
* unit test ([2d5a24e](https://github.com/aragon/app-backend/commit/2d5a24e9b47316275fe5f87eee008df50dbda2c8))
* unit test ([db82445](https://github.com/aragon/app-backend/commit/db824456b978a8c7564be535f234316c1d54edb2))
* unit test ([#688](https://github.com/aragon/app-backend/issues/688)) ([f6100e3](https://github.com/aragon/app-backend/commit/f6100e3d8af8e4690e94ddfe240491a95b3f1982))
* v2 routes + validation ([#707](https://github.com/aragon/app-backend/issues/707)) ([44fb7de](https://github.com/aragon/app-backend/commit/44fb7ded531d7e6d8a5db3e554e7658eed7c9477)), closes [#706](https://github.com/aragon/app-backend/issues/706)
* **votes:** add integration test for fetching past votes with retry via blockTimestamp/blockNumber ([#710](https://github.com/aragon/app-backend/issues/710)) ([dd34524](https://github.com/aragon/app-backend/commit/dd345244b8752fbb543fe14ad800446dfc119e5c))
* **votes:** add integration test for fetching past votes with retry via blockTimestamp/blockNumber ([#710](https://github.com/aragon/app-backend/issues/710)) ([a338e87](https://github.com/aragon/app-backend/commit/a338e870a72cb8981fe380574b836701c1032c20))

# [0.6.0](https://github.com/aragon/app-backend/compare/v0.5.2...v0.6.0) (2025-05-29)


### Bug Fixes

* conflicts fix ([e61e88a](https://github.com/aragon/app-backend/commit/e61e88abc92a2756bff06735e75005a2b783aed9))
* dao ens subdomain ([#576](https://github.com/aragon/app-backend/issues/576)) ([4869799](https://github.com/aragon/app-backend/commit/48697999df66ca32b205584bfa32f2e0df3f9ab3))
* **dao:** update document reference in Dao version upgrade logic ([#572](https://github.com/aragon/app-backend/issues/572)) ([719d323](https://github.com/aragon/app-backend/commit/719d3236afa8d9b910da6d33b306015b7ccf9a46))
* file ([#605](https://github.com/aragon/app-backend/issues/605)) ([5298dde](https://github.com/aragon/app-backend/commit/5298dde772dbe420905ed0661324b2672b29087a))
* **logAdmin:** update admin plugin handling and tests ([#593](https://github.com/aragon/app-backend/issues/593)) ([e99edd9](https://github.com/aragon/app-backend/commit/e99edd964233c7d7a5246a7310bb58d0357cd945))
* **logTokenVoting:** adjust onlyHistorical condition based on token block number ([#531](https://github.com/aragon/app-backend/issues/531)) ([54c9169](https://github.com/aragon/app-backend/commit/54c9169f63ce45af3fdb62a584ff39d11ffb5e71))
* mongodb save isHidden status ([#609](https://github.com/aragon/app-backend/issues/609)) ([1290ab4](https://github.com/aragon/app-backend/commit/1290ab43906e7a379625c340a08ac2cd8d52b1b0))
* **permissionHandler:** reorganize permission handling logic and update tests ([#546](https://github.com/aragon/app-backend/issues/546)) ([fa932c5](https://github.com/aragon/app-backend/commit/fa932c59f2932f3767882576da06a472af0f4bab))
* **proxyToken:** fallback to tokenTypeInfo.type for token type ([#574](https://github.com/aragon/app-backend/issues/574)) ([ab32186](https://github.com/aragon/app-backend/commit/ab32186c4fb5c2955fa73135b6c597f4baeba8c5))
* **proxyToken:** skip if goverance token ([#550](https://github.com/aragon/app-backend/issues/550)) ([6b8f48d](https://github.com/aragon/app-backend/commit/6b8f48d285961bddc9547553ada10038b23d8bfc))
* **proxyToken:** skip if goverance token staging ([#551](https://github.com/aragon/app-backend/issues/551)) ([d01d8fc](https://github.com/aragon/app-backend/commit/d01d8fc27970549914fd64f2888c999665cd3650))
* revert replace ens ([#575](https://github.com/aragon/app-backend/issues/575)) ([69acb53](https://github.com/aragon/app-backend/commit/69acb5341dd6d2564c553b0d6f15b23b6ad74006))
* **token:** ignore price fetching for testnet ([#547](https://github.com/aragon/app-backend/issues/547)) ([3dc6f54](https://github.com/aragon/app-backend/commit/3dc6f54b276cf0ab312329347985b60f520b23d5))


### Features

* admin api to set dao status ([#604](https://github.com/aragon/app-backend/issues/604)) ([12ca4fd](https://github.com/aragon/app-backend/commit/12ca4fd13a52222b4eff5dea29c4b947250ddbec))
* **aggregation:** add metadataIpfs field to aggregation and dao structures ([#558](https://github.com/aragon/app-backend/issues/558)) ([dc65481](https://github.com/aragon/app-backend/commit/dc654818f1e5f4be6771c393d665787d6e13da8c))
* **blockScout:** implement getAllTokenHolders method for fetching token holders with pagination ([#532](https://github.com/aragon/app-backend/issues/532)) ([45aa331](https://github.com/aragon/app-backend/commit/45aa331f7179bb0a7e44578ef2f6cd8661b6eb39))
* **crawler:** reset batch size based on run count in getLogsByBatch method ([#535](https://github.com/aragon/app-backend/issues/535)) ([bd5ffbc](https://github.com/aragon/app-backend/commit/bd5ffbcc61ba1a14f6531be8d64760dec24e15fb))
* **dao:** implement getDaoByEns endpoint and associated tests ([#556](https://github.com/aragon/app-backend/issues/556)) ([1eb6654](https://github.com/aragon/app-backend/commit/1eb6654f452ef606348de29466ed6cd44a06958b))
* **dao:** update getDaoDetails to accept network parameter and enhance tests ([#544](https://github.com/aragon/app-backend/issues/544)) ([2424a6d](https://github.com/aragon/app-backend/commit/2424a6d0362b7f588afd85ddb60e1e054e6778e9))
* heath endpoint ([827812b](https://github.com/aragon/app-backend/commit/827812b06d946f07caeade53f87b21fbb5304ad4))
* **memberInfo:** canCreateProposal check on chain ([#560](https://github.com/aragon/app-backend/issues/560)) ([371463c](https://github.com/aragon/app-backend/commit/371463c67426993f583f3fbf5057452cb33a07f0))
* **metadata:** Update existing metadata to the new active plugin and mark old one unsupported  ([#573](https://github.com/aragon/app-backend/issues/573)) ([a59a890](https://github.com/aragon/app-backend/commit/a59a8900b6e788a6159691fe0d9cb18539eb4e52))
* opt covalent token ([#602](https://github.com/aragon/app-backend/issues/602)) ([cdb3168](https://github.com/aragon/app-backend/commit/cdb31680ddaf8a57fcc3b61999b44d15e0c97e5f))
* opt tx category ([#603](https://github.com/aragon/app-backend/issues/603)) ([caa979d](https://github.com/aragon/app-backend/commit/caa979daa5e522073cd5a27a8daa0725d1107260))
* optimism config ([#581](https://github.com/aragon/app-backend/issues/581)) ([1707b99](https://github.com/aragon/app-backend/commit/1707b99d9e60e11c07f855b4f7edd876ada786ff))
* **plugin:** add plugin installation data handling api and tests ([#564](https://github.com/aragon/app-backend/issues/564)) ([d4f615d](https://github.com/aragon/app-backend/commit/d4f615df94b6841da55fa0e30829a8a4d3c54b9f))
* **plugin:** enhance installation data, improved error handling, serialization manually ([#569](https://github.com/aragon/app-backend/issues/569)) ([86f19bb](https://github.com/aragon/app-backend/commit/86f19bb4658c9480b28de15e3f9a0450054b8627))
* **plugin:** implement handleVersionUpgrade for DAO version management ([#571](https://github.com/aragon/app-backend/issues/571)) ([221b194](https://github.com/aragon/app-backend/commit/221b194eabbdcaa92ad3ae0cf98a9bbb490cba4c))
* **proposal:** getProposalDecodedActions endpoint + admin router recalculate actions ([#538](https://github.com/aragon/app-backend/issues/538)) ([11a2819](https://github.com/aragon/app-backend/commit/11a2819c40d608fcc91cf9a7a3be81792710dbed))
* **proposal:** implement canCreateProposal queue handling and related logic ([#562](https://github.com/aragon/app-backend/issues/562)) ([3766929](https://github.com/aragon/app-backend/commit/37669292b803a0fdf755d3cbcbb9c8444f496680))
* **subscan:** implement getAllTokenHolders ([#543](https://github.com/aragon/app-backend/issues/543)) ([94b3590](https://github.com/aragon/app-backend/commit/94b35903bad067c4590f0e9c23780d4bf4fbdcb9))
* **token:** add getClockMode method and integrate CLOCK_MODE handling in getPastVotes ([#529](https://github.com/aragon/app-backend/issues/529)) ([9f8c689](https://github.com/aragon/app-backend/commit/9f8c6892732da3bc54aac70c7443f46c6733107a))
* **tool:** add tool to fix broken transactions for DAOs ([#607](https://github.com/aragon/app-backend/issues/607)) ([13cadfc](https://github.com/aragon/app-backend/commit/13cadfc5dd8002126670a677d13c3b5d7cc152a5))
* **wallet:** safe wallet type return in proposal setting and general setting ([#570](https://github.com/aragon/app-backend/issues/570)) ([9cfea8f](https://github.com/aragon/app-backend/commit/9cfea8f76bc352a6c7990fd1eb9a69e6abf69c77))

## [0.5.2](https://github.com/aragon/app-backend/compare/v0.5.1...v0.5.2) (2025-05-05)


### Bug Fixes

* **govHandler:** Remove waiting time in case of realtime during handling transfer events ([#555](https://github.com/aragon/app-backend/issues/555)) ([37bb9d1](https://github.com/aragon/app-backend/commit/37bb9d1d2ce26b7fe1fd05adb1c11728a1e00c8e)), closes [#551](https://github.com/aragon/app-backend/issues/551) [#554](https://github.com/aragon/app-backend/issues/554)

## [0.5.1](https://github.com/aragon/app-backend/compare/v0.5.0...v0.5.1) (2025-05-05)


### Bug Fixes

* **proxyToken:** skip if goveranance token staging ([#551](https://github.com/aragon/app-backend/issues/551)) ([#553](https://github.com/aragon/app-backend/issues/553)) ([6abeb21](https://github.com/aragon/app-backend/commit/6abeb217e309a931c3602a8c38d616e524007229))

# [0.5.0](https://github.com/aragon/app-backend/compare/v0.4.1...v0.5.0) (2025-04-30)


### Bug Fixes

* format ([14ca2fd](https://github.com/aragon/app-backend/commit/14ca2fd412cbba5ad3dfa770b485910af9a36140))
* **memberEndpoint:** member balance model pagination was lacking network filter ([#502](https://github.com/aragon/app-backend/issues/502)) ([f38aa79](https://github.com/aragon/app-backend/commit/f38aa791ea61f052f25403997705e4105a0619f0))
* pm2 refactor ([#508](https://github.com/aragon/app-backend/issues/508)) ([6628109](https://github.com/aragon/app-backend/commit/6628109bf1947e4f80a92d6d617c9bf8ec2fd9a5))
* **proposal:** expose decoding in proposal endpoints ([#495](https://github.com/aragon/app-backend/issues/495)) ([bb51c1d](https://github.com/aragon/app-backend/commit/bb51c1d943071f9c1de08623a628865c781ffe75))


### Features

* **crawler:** removed parselog for transfer event with manual topic checking ([#515](https://github.com/aragon/app-backend/issues/515)) ([78ef87f](https://github.com/aragon/app-backend/commit/78ef87f31384620d176f5f15dd683a5e6fd03292))
* expose externalBodyResults  ([#524](https://github.com/aragon/app-backend/issues/524)) ([0372d91](https://github.com/aragon/app-backend/commit/0372d913fcc494d80ab60a4905dec0dcb192ec2a))
* heath endpoint ([#523](https://github.com/aragon/app-backend/issues/523)) ([0a4181a](https://github.com/aragon/app-backend/commit/0a4181ad59abc3f160dee80d8e9db13f64afac5c))
* **pagination:** fix pagination and decode action ([#497](https://github.com/aragon/app-backend/issues/497)) ([62c9ae3](https://github.com/aragon/app-backend/commit/62c9ae33be778ab7d4b432b1d8e46eb5b7e4bca9))
* peaq rpc timeout ([#505](https://github.com/aragon/app-backend/issues/505)) ([e637056](https://github.com/aragon/app-backend/commit/e6370562d6422342893d482aa70b5a22662a8dd5))
* **peaq:** debug peaq network ([#498](https://github.com/aragon/app-backend/issues/498)) ([10499fe](https://github.com/aragon/app-backend/commit/10499fe46e80945f6fc1171595d581bb922dd044))
* **rabbitmq:** more config and noop operation to keep alive connection ([#514](https://github.com/aragon/app-backend/issues/514)) ([e5d902a](https://github.com/aragon/app-backend/commit/e5d902a0700e4be161b1d3a1b9d100a19df1b4b5))

## [0.4.1](https://github.com/aragon/app-backend/compare/v0.4.0...v0.4.1) (2025-04-21)


### Bug Fixes

* **hotfix:** rabbitmq heartbeat, refactor parse transfer logs, pm2 restart on crash ([#516](https://github.com/aragon/app-backend/issues/516)) ([4ad6723](https://github.com/aragon/app-backend/commit/4ad672387303022e4ffcf875fd439063f095bbac))

# [0.4.0](https://github.com/aragon/app-backend/compare/v0.3.0...v0.4.0) (2025-04-18)


### Features

* peaq rpc timeout + member query + unit test ([e32a869](https://github.com/aragon/app-backend/commit/e32a86914fab02af0110ef180cee0e5d83c28f91))

# [0.3.0](https://github.com/aragon/app-backend/compare/v0.2.0...v0.3.0) (2025-04-16)


### Bug Fixes

* **blocknumber:** we subtract 1 from the adjust block as the block time is super fast in arbitrum ([#441](https://github.com/aragon/app-backend/issues/441)) ([7d578ec](https://github.com/aragon/app-backend/commit/7d578ec2c93b8332d289c5e2f39250349cbb9233))
* **crawler:**  try catch added on the pooling crawler ([#492](https://github.com/aragon/app-backend/issues/492)) ([024f149](https://github.com/aragon/app-backend/commit/024f149f088fd4b44170b7a1d495b321537d76ae))
* **crawler:** low range should be 5 ([#478](https://github.com/aragon/app-backend/issues/478)) ([5a06b24](https://github.com/aragon/app-backend/commit/5a06b247f66e0068ebbd6b3ab45c77cd209d6292))
* debug metrics ([#432](https://github.com/aragon/app-backend/issues/432)) ([3bbd494](https://github.com/aragon/app-backend/commit/3bbd494cc6c06b42955415ee273a5fb20bb00e7c))
* debug zksync ([#422](https://github.com/aragon/app-backend/issues/422)) ([a85b4d3](https://github.com/aragon/app-backend/commit/a85b4d35898c50511b046fd8122d368a917f8441))
* deployment new service ([#461](https://github.com/aragon/app-backend/issues/461)) ([37f74ed](https://github.com/aragon/app-backend/commit/37f74ed085dd140221455af391f4f7bcca09317f))
* **eventlistener:** remove unwanted transfer events ([#433](https://github.com/aragon/app-backend/issues/433)) ([3e82d34](https://github.com/aragon/app-backend/commit/3e82d344db75d8f94576e2d5e1d503d47bbb26b9))
* fix test using unavailable nodes ([#466](https://github.com/aragon/app-backend/issues/466)) ([90d0024](https://github.com/aragon/app-backend/commit/90d0024e4256bc6447f2809cbb73119ae0602380))
* **memberlist:** member listing now goes with separate logic with all… ([#393](https://github.com/aragon/app-backend/issues/393)) ([b4544d4](https://github.com/aragon/app-backend/commit/b4544d4e34b75056275fa840f4999377cdac96cf))
* **plugin:** install plugin on grant permission ([#453](https://github.com/aragon/app-backend/issues/453)) ([91ff789](https://github.com/aragon/app-backend/commit/91ff789a389eaa427504cb724cfd83cd3308f20e))
* **proposal:** check if parent proposal exist or not on reponse of indexed tx status ([#491](https://github.com/aragon/app-backend/issues/491)) ([d1ae2ed](https://github.com/aragon/app-backend/commit/d1ae2edbc8a5181b1a80197ff4c2dcbfc4b0bbca))
* queue proposal ([#469](https://github.com/aragon/app-backend/issues/469)) ([1b7368a](https://github.com/aragon/app-backend/commit/1b7368a15d142f1024e958ac6f7f2a0d3db8b8b0))
* release yml ([#446](https://github.com/aragon/app-backend/issues/446)) ([7c1efde](https://github.com/aragon/app-backend/commit/7c1efde0420e15bc6e9bf479a67a1ac89bd3a4f6))
* release yml ([#446](https://github.com/aragon/app-backend/issues/446)) ([#447](https://github.com/aragon/app-backend/issues/447)) ([d33e518](https://github.com/aragon/app-backend/commit/d33e51877512ee11c5ccfb98c02e7be857b711bd))
* **token:** taking price Usd from covalent first if covalent has the token info ([#454](https://github.com/aragon/app-backend/issues/454)) ([09860a2](https://github.com/aragon/app-backend/commit/09860a271dfb506f5f9e7995c1db5b03958e7703))


### Features

* aragon-admin-api service && endpoints to push back messaging in queue && Authentication ([#455](https://github.com/aragon/app-backend/issues/455)) ([60c282c](https://github.com/aragon/app-backend/commit/60c282c6a8f3e9807c823f2e1ec21367ffb390ed))
* db indenxing ([3c94b25](https://github.com/aragon/app-backend/commit/3c94b252aace25715520bd779ea75e91bb1d8f85))
* peaq web3 restructure ([#484](https://github.com/aragon/app-backend/issues/484)) ([ec6ce2b](https://github.com/aragon/app-backend/commit/ec6ce2beb13e45e35423af04e1bfdd7c6c358c5c)), closes [#486](https://github.com/aragon/app-backend/issues/486)
* **peaq:** default block number should be of plugin ([#489](https://github.com/aragon/app-backend/issues/489)) ([e23f0ec](https://github.com/aragon/app-backend/commit/e23f0ec1a507883e3ca48edb4fcae50c50a9c229))
* plugin slug check ([#457](https://github.com/aragon/app-backend/issues/457)) ([e7bfcdf](https://github.com/aragon/app-backend/commit/e7bfcdfa5b932088fef76c6d3a66cc4c4b259cb0))
* poolingCrawler ([#470](https://github.com/aragon/app-backend/issues/470)) ([2226fe3](https://github.com/aragon/app-backend/commit/2226fe37c6f84f3649df771939a1b25635e58f99))
* prod release ([#473](https://github.com/aragon/app-backend/issues/473)) ([1915ae2](https://github.com/aragon/app-backend/commit/1915ae240c8f5b13f0f9af8f4bd918ea8bf70dec)), closes [#451](https://github.com/aragon/app-backend/issues/451) [#453](https://github.com/aragon/app-backend/issues/453) [#454](https://github.com/aragon/app-backend/issues/454) [#457](https://github.com/aragon/app-backend/issues/457) [#456](https://github.com/aragon/app-backend/issues/456) [#455](https://github.com/aragon/app-backend/issues/455) [#461](https://github.com/aragon/app-backend/issues/461) [#462](https://github.com/aragon/app-backend/issues/462) [#463](https://github.com/aragon/app-backend/issues/463) [#466](https://github.com/aragon/app-backend/issues/466) [#465](https://github.com/aragon/app-backend/issues/465) [#464](https://github.com/aragon/app-backend/issues/464) [#469](https://github.com/aragon/app-backend/issues/469)
* proposal create handle spp ([#476](https://github.com/aragon/app-backend/issues/476)) ([29c6fc5](https://github.com/aragon/app-backend/commit/29c6fc55010a186209b866b3263928203643360c))
* rabbitmq skip duplicate with no response ([#456](https://github.com/aragon/app-backend/issues/456)) ([67b803b](https://github.com/aragon/app-backend/commit/67b803b362f1446f95e2a7bd4d3d4bf844232be9))
* **rates:** added more info in logs for debug ([#480](https://github.com/aragon/app-backend/issues/480)) ([03edf10](https://github.com/aragon/app-backend/commit/03edf108a9556a718deb8b407f03cc31c16d8fe3))
* release.yml ([#449](https://github.com/aragon/app-backend/issues/449)) ([2bc1a13](https://github.com/aragon/app-backend/commit/2bc1a13b9bcd7c19687b8e526507cbc681bd5bab)), closes [#446](https://github.com/aragon/app-backend/issues/446) [#448](https://github.com/aragon/app-backend/issues/448)
* return proposal created tx with slug ([#465](https://github.com/aragon/app-backend/issues/465)) ([693db03](https://github.com/aragon/app-backend/commit/693db03c5e2d674c1c4cf1c169f3f932ece302c3))

# [0.2.0](https://github.com/aragon/app-backend/compare/v0.1.1...v0.2.0) (2025-03-18)


### Bug Fixes

* alchemy transactions ([#407](https://github.com/aragon/app-backend/issues/407)) ([410b032](https://github.com/aragon/app-backend/commit/410b0326e475be7df03615a236c3c3612c15e7bf))
* dao metrics not count sub proposals, rates missing rabbitmq ([#417](https://github.com/aragon/app-backend/issues/417)) ([260b175](https://github.com/aragon/app-backend/commit/260b1757339d8f4a61b05087bbb1f5bdbaf0e440))
* deploy workflow node version ([a9dfdc6](https://github.com/aragon/app-backend/commit/a9dfdc6b8eb22b1e921fe5ec5bbe16524a5608f9))
* deploy workflow node version ([f613ac4](https://github.com/aragon/app-backend/commit/f613ac441e6626f0566e7ace7ead126afa26b574))
* deploy workflow node version ([606b7ad](https://github.com/aragon/app-backend/commit/606b7ad3dabc69d6935822e6a3c8a1c3f7f5cfda))
* deploy workflow node version ([dfe015d](https://github.com/aragon/app-backend/commit/dfe015d4bc53f2412de8c84151b6a80330a09889))
* deploy workflow node version ([b70d339](https://github.com/aragon/app-backend/commit/b70d3397012e9c53ace15f3a08908edc2e4900b1))
* deploy workflow node version ([304acec](https://github.com/aragon/app-backend/commit/304acecf9248538da1ef2074d227cc1fa51e2e35))
* deploy workflow node version ([438484b](https://github.com/aragon/app-backend/commit/438484b0ef4b6c59d2b4d2f526fac2e2e3d0eef1))
* deploy workflow node version ([b45ed8a](https://github.com/aragon/app-backend/commit/b45ed8a06d728128b260cfdfa56a263202179025))
* deploy workflow node version ([762c604](https://github.com/aragon/app-backend/commit/762c604a3d232f6a0037754da52452ed16d44699))
* deploy workflow node version ([#382](https://github.com/aragon/app-backend/issues/382)) ([37b8ed1](https://github.com/aragon/app-backend/commit/37b8ed18565f9fd35d78eb9aa8d3224464d5c558))
* format ([#389](https://github.com/aragon/app-backend/issues/389)) ([79fa528](https://github.com/aragon/app-backend/commit/79fa528d77d270b2358f382068369f0b3d32d1c2))
* git workflow ([#383](https://github.com/aragon/app-backend/issues/383)) ([6bb2533](https://github.com/aragon/app-backend/commit/6bb253378c7e0b2b99ac97e9ddf5e83beec5243c))
* test release ([#410](https://github.com/aragon/app-backend/issues/410)) ([cfce1bb](https://github.com/aragon/app-backend/commit/cfce1bbbd773eba1be39551c6f97348f8f1aa046))
* uninstall plugin bug ([#411](https://github.com/aragon/app-backend/issues/411)) ([d0ff662](https://github.com/aragon/app-backend/commit/d0ff662b03b10aa3de96d5379c7407fad5865bca))


### Features

* **APP-4063:** Logz too many error event on missing minApproval ([#378](https://github.com/aragon/app-backend/issues/378)) ([02e440b](https://github.com/aragon/app-backend/commit/02e440bd4f6fafa747c88b96e3ea53c5ed07bfaf))
* **APP-4063:** semantic-release ([#379](https://github.com/aragon/app-backend/issues/379)) ([52632e1](https://github.com/aragon/app-backend/commit/52632e1f6277423618d39f35a6d01a749bfebff3))
* **APP-4075:** support multisig abi v2 ([#387](https://github.com/aragon/app-backend/issues/387)) ([bf7d65a](https://github.com/aragon/app-backend/commit/bf7d65ac8d15bcc23eb067dba4b832d7a528d369))
* on revoke only uninstall when plugin hasTarget ([#388](https://github.com/aragon/app-backend/issues/388)) ([7c2db69](https://github.com/aragon/app-backend/commit/7c2db695361588a7648b7e0a74c13d333e625277))
