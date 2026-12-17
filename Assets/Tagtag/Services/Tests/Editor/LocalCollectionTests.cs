using System;
using System.IO;
using System.Threading.Tasks;
using NUnit.Framework;

namespace Tagtag.Services.Tests
{
    public sealed class LocalCollectionTests
    {
        private string directory;

        [SetUp]
        public void SetUp()
        {
            directory = Path.Combine(Path.GetTempPath(), "tagtag-collection-" + Guid.NewGuid().ToString("N"));
        }

        [TearDown]
        public void TearDown()
        {
            if (Directory.Exists(directory)) Directory.Delete(directory, true);
        }

        [Test]
        public async Task PagesAreCombinedBeforeReplacingTheBook()
        {
            var first = new CollectionList { items = new[] { new CollectedSticker { id = "later", collectedAt = 2 } }, nextCursor = "next" };
            var book = await CollectionList.LoadAll(cursor => Task.FromResult(cursor == null ? first :
                new CollectionList { items = new[] { new CollectedSticker { id = "earlier", collectedAt = 1 } } }));
            Assert.That(book.Count, Is.EqualTo(2));
            Assert.That(book[0].id, Is.EqualTo("earlier"));

            var cache = new LocalCollection(directory);
            cache.Save("test", book);
            Assert.ThrowsAsync<ApiFailure>(async () => cache.Save("test", await CollectionList.LoadAll(cursor =>
                cursor == null ? Task.FromResult(first) : throw new ApiFailure("Offline"))));
            Assert.That(cache.Read("test").Count, Is.EqualTo(2));
            Assert.ThrowsAsync<ApiFailure>(async () => await CollectionList.LoadAll(_ => Task.FromResult(first)));
        }

        [Test]
        public void RevokedNoteStaysUnavailableWhenReadingBackup()
        {
            var cache = new LocalCollection(directory);
            cache.Save("test-review", new[] { new CollectedSticker { id = "example", note = "Test before moderation", collectedAt = 1 } });
            cache.Save("test-review", new[] { new CollectedSticker { id = "example", unavailable = true, note = "", collectedAt = 1 } });
            Assert.That(cache.Read("test-review")[0].unavailable, Is.True);
            File.WriteAllText(Directory.GetFiles(directory, "*.json")[0], "{broken json");
            Assert.That(new LocalCollection(directory).Read("test-review")[0].note, Is.Empty, "Reading the cache after content removal should not restore the revoked note.");
        }

        [Test]
        public void ReplacingCollectionKeepsLastCompleteCopyForCorruptionFallback()
        {
            var cache = new LocalCollection(directory);
            cache.Save("uid", new[] { new CollectedSticker { id = "older", collectedAt = 1 } });
            cache.Save("uid", new[] { new CollectedSticker { id = "newer", collectedAt = 2 } });
            Assert.AreEqual("newer", cache.Read("uid")[0].id);

            string primary = Directory.GetFiles(directory, "*.json")[0];
            File.WriteAllText(primary, "{broken json");
            Assert.AreEqual("older", cache.Read("uid")[0].id);
        }

        [Test]
        public void InterruptedFirstWriteCanRecoverTemporaryCopyAndRemoveCleansAllCopies()
        {
            var cache = new LocalCollection(directory);
            cache.Save("uid", new[] { new CollectedSticker { id = "recoverable", collectedAt = 1 } });
            string primary = Directory.GetFiles(directory, "*.json")[0];
            File.Move(primary, primary + ".tmp");
            Assert.AreEqual("recoverable", cache.Read("uid")[0].id);

            cache.Remove("uid");
            Assert.AreEqual(0, Directory.GetFiles(directory).Length);
            Assert.AreEqual(0, cache.Read("uid").Count);
        }
    }
}
